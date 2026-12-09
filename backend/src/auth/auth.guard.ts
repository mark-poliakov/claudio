import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import jwt from 'jsonwebtoken';

interface JwtPayload {
  sub?: string;
  email?: string;
}

export interface AuthenticatedRequest {
  user?: { id: string; email: string };
}

@Injectable()
export class AuthGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest & {
      headers: Record<string, string | undefined>;
    }>();
    const authorization = request.headers.authorization;
    if (!authorization?.startsWith('Bearer ')) {
      throw new UnauthorizedException('Bearer token required');
    }

    try {
      const payload = jwt.verify(
        authorization.slice(7),
        process.env.JWT_SECRET || 'development-only-secret-change-me',
      ) as JwtPayload;
      if (!payload.sub) throw new Error('Missing subject');
      request.user = { id: payload.sub, email: payload.email || '' };
      return true;
    } catch {
      throw new UnauthorizedException('Invalid or expired access token');
    }
  }
}
