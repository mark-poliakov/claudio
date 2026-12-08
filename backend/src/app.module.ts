import { Module } from '@nestjs/common';
import { AuthModule } from './auth/auth.module.js';
import { HealthController } from './health.controller.js';
import { ProjectsModule } from './projects/projects.module.js';

@Module({
  imports: [AuthModule, ProjectsModule],
  controllers: [HealthController],
})
export class AppModule {}