import { IsString, IsOptional, IsNumber } from 'class-validator';

export class CreateVideoDto {
  @IsNumber()
  lesson_id: number;

  @IsString()
  videoName: string;

  @IsOptional()
  @IsString()
  lessonName?: string;

  @IsOptional()
  @IsString()
  status?: string;

  @IsOptional()
  @IsNumber()
  size?: number;

  @IsOptional()
  @IsString()
  videoUrl?: string;
}
