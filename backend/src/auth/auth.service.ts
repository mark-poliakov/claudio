import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import bcrypt from 'bcryptjs';
import jwt, { type SignOptions } from 'jsonwebtoken';
import { PrismaService } from '../common/prisma.service.js';
import { LoginDto, RegisterDto } from './dto.js';

export interface AuthUser {
  id: string;
  email: string;
  name: string | null;
  createdAt: Date;
  updatedAt: Date;
}

const memoryUsers = new Map<string, AuthUser & { passwordHash: string }>();

@Injectable()
export class AuthService {
  constructor(private readonly prisma: PrismaService) {}

  async register(dto: RegisterDto) {
    const email = dto.email.trim().toLowerCase();
    const passwordHash = await bcrypt.hash(dto.password, 12);

    if (this.prisma.client) {
      const existing = await this.prisma.client.user.findUnique({ where: { email } });
      if (existing) throw new ConflictException('На вказану пошту вже зареєстровано обліковий запис');

      const user = await this.prisma.client.user.create({
        data: { email, passwordHash, name: dto.name?.trim() || null },
      });
      return this.createSession(user);
    }

    if ([...memoryUsers.values()].some((user) => user.email === email)) {
      throw new ConflictException('На вказану пошту вже зареєстровано обліковий запис');
    }

    const now = new Date();
    const user = {
      id: crypto.randomUUID(),
      email,
      name: dto.name?.trim() || null,
      passwordHash,
      createdAt: now,
      updatedAt: now,
    };
    memoryUsers.set(user.id, user);
    return this.createSession(user);
  }

  async login(dto: LoginDto) {
    const email = dto.email.trim().toLowerCase();
    let user: (AuthUser & { passwordHash: string }) | null = null;

    if (this.prisma.client) {
      const record = await this.prisma.client.user.findUnique({ where: { email } });
      if (record) user = record;
    } else {
      user = [...memoryUsers.values()].find((record) => record.email === email) ?? null;
    }

    if (!user || !(await bcrypt.compare(dto.password, user.passwordHash))) {
      throw new UnauthorizedException('Пошта або пароль неправильні');
    }
    return this.createSession(user);
  }

  async findById(id: string): Promise<AuthUser | null> {
    if (this.prisma.client) {
      return this.prisma.client.user.findUnique({
        where: { id },
        select: { id: true, email: true, name: true, createdAt: true, updatedAt: true },
      });
    }
    const user = memoryUsers.get(id);
    if (!user) return null;
    const { passwordHash: _passwordHash, ...publicUser } = user;
    return publicUser;
  }

  private createSession(user: AuthUser & { passwordHash?: string }) {
    const secret = process.env.JWT_SECRET || 'development-only-secret-change-me';
    const expiresIn = (process.env.JWT_EXPIRES_IN || '3d') as SignOptions['expiresIn'];
    const accessToken = jwt.sign({ sub: user.id, email: user.email }, secret, { expiresIn });
    const { passwordHash: _passwordHash, ...publicUser } = user as AuthUser & {
      passwordHash: string;
    };
    return { accessToken, user: publicUser };
  }
}
