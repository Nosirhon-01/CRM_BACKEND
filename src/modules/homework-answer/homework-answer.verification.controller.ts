import {
  Controller,
  Get,
  Param,
  ParseIntPipe,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { HomeworkAnswerService } from './homework-answer.service';

@ApiBearerAuth()
@ApiTags('Homework Answer - Verification')
@Controller('homework-answer')
export class HomeworkAnswerVerificationController {
  constructor(private readonly service: HomeworkAnswerService) {}

  // ── GET /homework-answer/verify/:answerId ──────────────────────────────────
  @ApiOperation({ summary: 'Get homework submission details for verification (teacher review)' })
  @Get('verify/:answerId')
  getVerificationDetails(@Param('answerId', ParseIntPipe) answerId: number) {
    return this.service.getVerificationDetails(answerId);
  }

  // ── GET /homework-answer/verify-full/:answerId ─────────────────────────────
  @ApiOperation({ summary: 'Get complete verification data including file details' })
  @Get('verify-full/:answerId')
  getFullVerificationData(@Param('answerId', ParseIntPipe) answerId: number) {
    return this.service.getFullVerificationData(answerId);
  }
}
