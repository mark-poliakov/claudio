import { Module } from '@nestjs/common';
import { PrismaService } from '../common/prisma.service.js';
import { AuthGuard } from '../auth/auth.guard.js';
import { ProjectsController } from './projects.controller.js';
import { ProjectsService } from './projects.service.js';

@Module({
  controllers: [ProjectsController],
  providers: [ProjectsService, PrismaService, AuthGuard],
})
export class ProjectsModule {}
