import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsNotEmpty, IsNumber, IsString } from 'class-validator';

export class CreateHomeworkAnswerDto {
  @ApiProperty({ example: 1, description: 'Homework ID' })
  @Transform(({ value }) => parseInt(value))
  @IsNumber()
  @IsNotEmpty()
  homework_id: number;

  @ApiProperty({ example: 1, description: 'Student ID' })
  @Transform(({ value }) => parseInt(value))
  @IsNumber()
  @IsNotEmpty()
  student_id: number;

  @ApiProperty({ example: 'My homework answer' })
  @IsString()
  @IsNotEmpty()
  title: string;
}
