import { Injectable, OnModuleDestroy } from '@nestjs/common';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../generated/prisma/client.js';

@Injectable()
export class PrismaService implements OnModuleDestroy {
  readonly client: PrismaClient | null;

  constructor() {
    const databaseUrl = process.env.DATABASE_URL;
    if (!databaseUrl) {
      this.client = null;
      return;
    }

    const adapter = new PrismaPg(databaseUrl);
    this.client = new PrismaClient({ adapter });
  }

  async onModuleDestroy() {
    await this.client?.$disconnect();
  }
}
