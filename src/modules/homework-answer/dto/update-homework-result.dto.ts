import { ApiProperty } from '@nestjs/swagger';
import { IsNumber, IsOptional, IsString, Max, Min } from 'class-validator';

export class UpdateHomeworkResultDto {
  @ApiProperty({ example: 85, description: 'Score (0–100)', required: false })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(100)
  score?: number;

  @ApiProperty({ example: 'Good work!', description: 'Teacher comment', required: false })
  @IsOptional()
  @IsString()
  comment?: string;

  @ApiProperty({
    example: 'ACCEPTED',
    enum: ['PENDING', 'ACCEPTED', 'REJECTED'],
    required: false,
  })
  @IsOptional()
  @IsString()
  status?: 'PENDING' | 'ACCEPTED' | 'REJECTED';
}
