import { IsDateString, IsInt, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateExamDto {
  @IsInt()
  @IsOptional()
  lesson_id?: number;

  @IsString()
  @IsNotEmpty()
  title: string;

  @IsDateString()
  @IsNotEmpty()
  exam_date: string;

  @IsInt()
  @IsNotEmpty()
  duration_minutes: number;

  @IsInt()
  @IsOptional()
  max_score?: number;
}
