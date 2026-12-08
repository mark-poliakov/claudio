import {
  ForbiddenException,
  Injectable,
  NotFoundException,
  ServiceUnavailableException,
} from '@nestjs/common';
import {
  DeleteObjectCommand,
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { randomUUID } from 'node:crypto';
import { PrismaService } from '../common/prisma.service.js';
import { CreateProjectDto, StorageKeyDto, UpdateProjectDto } from './dto.js';

export interface ProjectRecord {
  id: string;
  name: string;
  description: string | null;
  storageKey: string | null;
  ownerId: string;
  createdAt: Date;
  updatedAt: Date;
}

const memoryProjects = new Map<string, ProjectRecord>();

@Injectable()
export class ProjectsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(ownerId: string, dto: CreateProjectDto) {
    if (this.prisma.client) {
      return this.prisma.client.project.create({
        data: { name: dto.name.trim(), description: dto.description?.trim() || null, ownerId },
      });
    }
    const now = new Date();
    const project: ProjectRecord = {
      id: randomUUID(),
      name: dto.name.trim(),
      description: dto.description?.trim() || null,
      storageKey: null,
      ownerId,
      createdAt: now,
      updatedAt: now,
    };
    memoryProjects.set(project.id, project);
    return project;
  }

  async findAll(ownerId: string) {
    if (this.prisma.client) {
      return this.prisma.client.project.findMany({
        where: { ownerId },
        orderBy: { updatedAt: 'desc' },
      });
    }
    return [...memoryProjects.values()]
      .filter((project) => project.ownerId === ownerId)
      .sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime());
  }

  async findOne(ownerId: string, id: string) {
    const project = await this.getOwnedProject(ownerId, id);
    return project;
  }

  async update(ownerId: string, id: string, dto: UpdateProjectDto) {
    await this.getOwnedProject(ownerId, id);
    const data = {
      ...(dto.name !== undefined ? { name: dto.name.trim() } : {}),
      ...(dto.description !== undefined ? { description: dto.description.trim() || null } : {}),
    };
    if (this.prisma.client) {
      return this.prisma.client.project.update({ where: { id }, data });
    }
    const project = memoryProjects.get(id)!;
    const updated = { ...project, ...data, updatedAt: new Date() };
    memoryProjects.set(id, updated);
    return updated;
  }

  async remove(ownerId: string, id: string) {
    const project = await this.getOwnedProject(ownerId, id);
    if (this.prisma.client) {
      await this.prisma.client.project.delete({ where: { id } });
    } else {
      memoryProjects.delete(id);
    }
    if (project.storageKey) await this.deleteObject(project.storageKey);
    return { deleted: true, id };
  }

  async createUploadUrl(ownerId: string, id: string, dto: StorageKeyDto) {
    await this.getOwnedProject(ownerId, id);
    const s3 = this.requireS3();
    const key = `projects/${ownerId}/${id}/${randomUUID()}-${dto.fileName.replace(/[^a-zA-Z0-9._-]/g, '_')}`;
    const expiresIn = Math.min(dto.expiresInSeconds ?? 900, 3600);
    const uploadUrl = await getSignedUrl(
      s3,
      new PutObjectCommand({
        Bucket: s3.bucket,
        Key: key,
        ContentType: dto.contentType || 'application/octet-stream',
      }),
      { expiresIn },
    );
    if (this.prisma.client) {
      await this.prisma.client.project.update({ where: { id }, data: { storageKey: key } });
    } else {
      const project = memoryProjects.get(id)!;
      memoryProjects.set(id, { ...project, storageKey: key, updatedAt: new Date() });
    }
    return { key, uploadUrl, expiresIn };
  }

  async createDownloadUrl(ownerId: string, id: string) {
    const project = await this.getOwnedProject(ownerId, id);
    if (!project.storageKey) throw new NotFoundException('Project has no stored audio object');
    const s3 = this.requireS3();
    const safeUrl = await getSignedUrl(
      s3,
      new GetObjectCommand({ Bucket: s3.bucket, Key: project.storageKey }),
      { expiresIn: 900 },
    );
    return { key: project.storageKey, downloadUrl: safeUrl, expiresIn: 900 };
  }

  private async getOwnedProject(ownerId: string, id: string): Promise<ProjectRecord> {
    let project: ProjectRecord | null;
    if (this.prisma.client) {
      project = await this.prisma.client.project.findUnique({ where: { id } });
    } else {
      project = memoryProjects.get(id) ?? null;
    }
    if (!project) throw new NotFoundException('Project not found');
    if (project.ownerId !== ownerId) throw new ForbiddenException('Project belongs to another user');
    return project;
  }

  private requireS3(): S3Client & { bucket: string } {
    const accountId = process.env.R2_ACCOUNT_ID;
    const accessKeyId = process.env.R2_ACCESS_KEY_ID;
    const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY;
    const bucket = process.env.R2_BUCKET;
    if (!accountId || !accessKeyId || !secretAccessKey || !bucket) {
      throw new ServiceUnavailableException('Cloudflare R2 is not configured');
    }
    const client = new S3Client({
      region: 'auto',
      endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
      credentials: { accessKeyId, secretAccessKey },
      forcePathStyle: true,
    }) as S3Client & { bucket: string };
    client.bucket = bucket;
    return client;
  }

  private async deleteObject(key: string) {
    const accountId = process.env.R2_ACCOUNT_ID;
    const accessKeyId = process.env.R2_ACCESS_KEY_ID;
    const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY;
    const bucket = process.env.R2_BUCKET;
    if (!accountId || !accessKeyId || !secretAccessKey || !bucket) return;
    const s3 = new S3Client({
      region: 'auto',
      endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
      credentials: { accessKeyId, secretAccessKey },
      forcePathStyle: true,
    });
    await s3.send(new DeleteObjectCommand({ Bucket: bucket, Key: key }));
  }
}
