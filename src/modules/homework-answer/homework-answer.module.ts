import { Module } from '@nestjs/common';
import { HomeworkAnswerController } from './homework-answer.controller';
import { HomeworkAnswerVerificationController } from './homework-answer.verification.controller';
import { HomeworkAnswerService } from './homework-answer.service';

@Module({
  controllers: [HomeworkAnswerController, HomeworkAnswerVerificationController],
  providers: [HomeworkAnswerService],
})
export class HomeworkAnswerModule {}
