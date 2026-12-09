import { IsInt, IsOptional, IsString, MaxLength, Min } from 'class-validator';

export class CreateProjectDto {
  @IsString()
  @MaxLength(200)
  name: string;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  description?: string;
}

export class UpdateProjectDto {
  @IsOptional()
  @IsString()
  @MaxLength(200)
  name?: string;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  description?: string;
}

export class StorageKeyDto {
  @IsString()
  @MaxLength(500)
  fileName: string;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  contentType?: string;

  @IsOptional()
  @IsInt()
  @Min(60)
  expiresInSeconds?: number;
}
