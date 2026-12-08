import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard, type AuthenticatedRequest } from '../auth/auth.guard.js';
import { CreateProjectDto, StorageKeyDto, UpdateProjectDto } from './dto.js';
import { ProjectsService } from './projects.service.js';

@Controller('projects')
@UseGuards(AuthGuard)
export class ProjectsController {
  constructor(private readonly projects: ProjectsService) {}

  @Post()
  create(@Req() request: AuthenticatedRequest, @Body() dto: CreateProjectDto) {
    return this.projects.create(request.user!.id, dto);
  }

  @Get()
  findAll(@Req() request: AuthenticatedRequest) {
    return this.projects.findAll(request.user!.id);
  }

  @Get(':id')
  findOne(@Req() request: AuthenticatedRequest, @Param('id') id: string) {
    return this.projects.findOne(request.user!.id, id);
  }

  @Patch(':id')
  update(
    @Req() request: AuthenticatedRequest,
    @Param('id') id: string,
    @Body() dto: UpdateProjectDto,
  ) {
    return this.projects.update(request.user!.id, id, dto);
  }

  @Delete(':id')
  remove(@Req() request: AuthenticatedRequest, @Param('id') id: string) {
    return this.projects.remove(request.user!.id, id);
  }

  @Post(':id/storage/upload-url')
  createUploadUrl(
    @Req() request: AuthenticatedRequest,
    @Param('id') id: string,
    @Body() dto: StorageKeyDto,
  ) {
    return this.projects.createUploadUrl(request.user!.id, id, dto);
  }

  @Post(':id/storage/download-url')
  createDownloadUrl(@Req() request: AuthenticatedRequest, @Param('id') id: string) {
    return this.projects.createDownloadUrl(request.user!.id, id);
  }
}
