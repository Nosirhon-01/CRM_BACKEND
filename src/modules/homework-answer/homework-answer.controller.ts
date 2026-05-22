import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBearerAuth, ApiBody, ApiConsumes, ApiOperation, ApiTags } from '@nestjs/swagger';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { HomeworkAnswerService } from './homework-answer.service';
import { CreateHomeworkAnswerDto } from './dto/create-homework-answer.dto';
import { UpdateHomeworkResultDto } from './dto/update-homework-result.dto';

const ALLOWED_MIMES = [
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/zip',
  'application/x-zip-compressed',
  'image/png',
  'image/jpeg',
  'image/jpg',
];

@ApiBearerAuth()
@ApiTags('Homework Answer')
@Controller('homework-answer')
export class HomeworkAnswerController {
  constructor(private readonly service: HomeworkAnswerService) {}

  // ── POST /homework-answer ─────────────────────────────────────────────────
  @ApiOperation({ summary: 'Student submits homework (multipart/form-data)' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        homework_id: { type: 'number' },
        student_id: { type: 'number' },
        title: { type: 'string' },
        file: { type: 'string', format: 'binary' },
      },
      required: ['homework_id', 'student_id', 'title'],
    },
  })
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: './src/uploads/homework-answers',
        filename: (_req, file, cb) => {
          const unique = Date.now() + '-' + Math.round(Math.random() * 1e9);
          cb(null, `${unique}${extname(file.originalname)}`);
        },
      }),
      fileFilter: (_req, file, cb) => {
        if (ALLOWED_MIMES.includes(file.mimetype)) {
          cb(null, true);
        } else {
          cb(new Error('Unsupported file type. Allowed: pdf, docx, zip, png, jpg'), false);
        }
      },
      limits: { fileSize: 20 * 1024 * 1024 }, // 20 MB
    }),
  )
  @Post()
  submitHomework(
    @Body() dto: CreateHomeworkAnswerDto,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    return this.service.submitHomework(dto, file?.filename);
  }

  // ── GET /homework-answer/homework/:homeworkId ────────────────────────────
  @ApiOperation({ summary: 'Teacher gets all submissions for a homework' })
  @Get('homework/:homeworkId')
  getSubmissions(@Param('homeworkId', ParseIntPipe) homeworkId: number) {
    return this.service.getSubmissionsByHomework(homeworkId);
  }

  // ── GET /homework-answer/verify/:answerId ──────────────────────────────────
  @ApiOperation({ summary: 'Get homework submission details for verification' })
  @Get('verify/:answerId')
  getVerificationDetails(@Param('answerId', ParseIntPipe) answerId: number) {
    return this.service.getVerificationDetails(answerId);
  }

  // ── GET /homework-answer/check ───────────────────────────────────────────
  @ApiOperation({ summary: 'Check if student already submitted' })
  @Get('check')
  checkSubmission(
    @Query('homework_id', ParseIntPipe) homeworkId: number,
    @Query('student_id', ParseIntPipe) studentId: number,
  ) {
    return this.service.checkSubmission(homeworkId, studentId);
  }

  // ── PATCH /homework-answer/result/:id ────────────────────────────────────
  @ApiOperation({ summary: 'Teacher grades a submission (score, comment, status)' })
  @Patch('result/:id')
  gradeSubmission(
    @Param('id', ParseIntPipe) answerId: number,
    @Body() dto: UpdateHomeworkResultDto,
  ) {
    return this.service.gradeSubmission(answerId, dto);
  }
}
