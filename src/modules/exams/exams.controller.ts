import { Controller, Get, Post, Body, Patch, Param, Delete, ParseIntPipe } from '@nestjs/common';
import { ExamsService } from './exams.service';
import { CreateExamDto } from './dto/create-exam.dto';
import { JoinExamDto } from './dto/join-exam.dto';

@Controller('groups/:groupId/exams')
export class ExamsController {
  constructor(private readonly examsService: ExamsService) {}

  @Post()
  create(
    @Param('groupId', ParseIntPipe) groupId: number,
    @Body() createExamDto: CreateExamDto
  ) {
    return this.examsService.create(groupId, createExamDto);
  }

  @Get()
  findAll(@Param('groupId', ParseIntPipe) groupId: number) {
    return this.examsService.findAllByGroupId(groupId);
  }

  @Get(':id/submissions')
  findSubmissions(
    @Param('groupId', ParseIntPipe) groupId: number,
    @Param('id', ParseIntPipe) id: number
  ) {
    return this.examsService.findSubmissions(groupId, id);
  }

  @Get(':id/participants')
  getParticipants(
    @Param('id', ParseIntPipe) id: number
  ) {
    return this.examsService.getExamParticipants(id);
  }

  @Post(':id/join')
  joinExam(
    @Param('id', ParseIntPipe) examId: number,
    @Body() joinExamDto: JoinExamDto
  ) {
    return this.examsService.joinExam(examId, joinExamDto.student_id);
  }

  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateExamDto: Partial<CreateExamDto>
  ) {
    return this.examsService.update(id, updateExamDto);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.examsService.remove(id);
  }
}
