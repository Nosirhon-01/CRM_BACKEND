import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from 'src/core/database/prisma.service';
import { CreateHomeworkAnswerDto } from './dto/create-homework-answer.dto';
import { UpdateHomeworkResultDto } from './dto/update-homework-result.dto';
import { HomeworkStatus, Status } from '@prisma/client';

@Injectable()
export class HomeworkAnswerService {
  constructor(private readonly prisma: PrismaService) {}

  // ─── Student submits homework ───────────────────────────────────────────────
  async submitHomework(
    payload: CreateHomeworkAnswerDto,
    filename?: string,
  ) {
    // 1. Homework exists?
    const homework = await this.prisma.homework.findUnique({
      where: { id: payload.homework_id },
    });
    if (!homework) {
      throw new NotFoundException('Homework not found with this id');
    }

    // 2. Student exists?
    const student = await this.prisma.student.findUnique({
      where: { id: payload.student_id },
    });
    if (!student) {
      throw new NotFoundException('Student not found with this id');
    }

    // 3. Duplicate check – a student can submit only once
    const existing = await this.prisma.homeworkAnswerStudent.findFirst({
      where: {
        homework_id: payload.homework_id,
        student_id: payload.student_id,
      },
    });
    if (existing) {
      throw new BadRequestException(
        'You have already submitted this homework',
      );
    }

    // 4. Create record
    const answer = await this.prisma.homeworkAnswerStudent.create({
      data: {
        homework_id: payload.homework_id,
        student_id: payload.student_id,
        title: payload.title,
        file: filename ?? null,
        status: HomeworkStatus.PENDING,
      },
      select: {
        id: true,
        title: true,
        file: true,
        status: true,
        created_at: true,
        students: {
          select: { id: true, first_name: true, last_name: true },
        },
        homework: {
          select: { id: true, title: true },
        },
      },
    });

    return {
      success: true,
      message: 'Homework submitted successfully',
      data: answer,
    };
  }

  // ─── Teacher gets all submissions for a homework ────────────────────────────
  async getSubmissionsByHomework(homeworkId: number) {
    const homework = await this.prisma.homework.findUnique({
      where: { id: homeworkId },
      select: {
        id: true,
        title: true,
        created_at: true,
        groups: {
          select: {
            id: true,
            name: true,
            studentGroups: {
              where: { status: Status.active },
              select: {
                students: {
                  select: {
                    id: true,
                    first_name: true,
                    last_name: true,
                    phone: true,
                    photo: true,
                  },
                },
              },
            },
          },
        },
      },
    });
    if (!homework) {
      throw new NotFoundException('Homework not found with this id');
    }

    const submissions = await this.prisma.homeworkAnswerStudent.findMany({
      where: { homework_id: homeworkId },
      select: {
        id: true,
        title: true,
        file: true,
        status: true,
        created_at: true,
        students: {
          select: {
            id: true,
            first_name: true,
            last_name: true,
            phone: true,
            photo: true,
          },
        },
        HomeworkResult: {
          orderBy: { created_at: 'desc' },
          take: 1,
          select: {
            id: true,
            score: true,
            comment: true,
            created_at: true,
          },
        },
      },
      orderBy: { created_at: 'desc' },
    });

    const formatted = submissions.map((s) => ({
      id: s.id,
      title: s.title,
      file: s.file,
      status: s.status,
      created_at: s.created_at,
      student: s.students,
      result: s.HomeworkResult[0] ?? null,
    }));

    const groupStudents = homework.groups.studentGroups.map((sg) => sg.students);
    const submittedStudentIds = new Set(
      formatted.map((submission) => submission.student.id),
    );
    const notSubmitted = groupStudents
      .filter((student) => !submittedStudentIds.has(student.id))
      .map((student) => ({
        id: `not-submitted-${student.id}`,
        title: null,
        file: null,
        status: 'NOT_SUBMITTED',
        created_at: null,
        student,
        result: null,
      }));

    return {
      success: true,
      data: {
        homework: {
          id: homework.id,
          title: homework.title,
          created_at: homework.created_at,
          deadline_at: new Date(
            homework.created_at.getTime() + 16 * 60 * 60 * 1000,
          ),
          group: {
            id: homework.groups.id,
            name: homework.groups.name,
          },
          total_students: groupStudents.length,
        },
        submissions: formatted,
        not_submitted: notSubmitted,
      },
    };
  }

  // ─── Teacher grades / comments on a submission ──────────────────────────────
  async gradeSubmission(answerId: number, dto: UpdateHomeworkResultDto) {
    const answer = await this.prisma.homeworkAnswerStudent.findUnique({
      where: { id: answerId },
    });
    if (!answer) {
      throw new NotFoundException('Submission not found with this id');
    }

    // Update status on the answer if provided
    if (dto.status) {
      await this.prisma.homeworkAnswerStudent.update({
        where: { id: answerId },
        data: { status: dto.status as HomeworkStatus },
      });
    }

    // Upsert result (one result per submission)
    const existingResult = await this.prisma.homeworkResult.findFirst({
      where: { homework_answer_student_id: answerId },
    });

    let result;
    if (existingResult) {
      result = await this.prisma.homeworkResult.update({
        where: { id: existingResult.id },
        data: {
          score: dto.score,
          comment: dto.comment,
        },
      });
    } else {
      result = await this.prisma.homeworkResult.create({
        data: {
          homework_answer_student_id: answerId,
          score: dto.score,
          comment: dto.comment,
        },
      });
    }

    return {
      success: true,
      message: 'Homework graded successfully',
      data: result,
    };
  }

  // ─── Get verification details for a submission ────────────────────────────────
  async getVerificationDetails(answerId: number) {
    const submission = await this.prisma.homeworkAnswerStudent.findUnique({
      where: { id: answerId },
      select: {
        id: true,
        title: true,
        file: true,
        status: true,
        created_at: true,
        students: {
          select: {
            id: true,
            first_name: true,
            last_name: true,
            phone: true,
            photo: true,
            email: true,
          },
        },
        homework: {
          select: {
            id: true,
            title: true,
            created_at: true,
          },
        },
        HomeworkResult: {
          orderBy: { created_at: 'desc' },
          take: 1,
          select: {
            id: true,
            score: true,
            comment: true,
            created_at: true,
          },
        },
      },
    });

    if (!submission) {
      throw new NotFoundException('Submission not found with this id');
    }

    return {
      success: true,
      data: {
        id: submission.id,
        title: submission.title,
        file: submission.file,
        status: submission.status,
        submitted_at: submission.created_at,
        student: {
          id: submission.students.id,
          first_name: submission.students.first_name,
          last_name: submission.students.last_name,
          full_name: `${submission.students.first_name} ${submission.students.last_name}`,
          phone: submission.students.phone,
          email: submission.students.email,
          photo: submission.students.photo,
        },
        homework: {
          id: submission.homework.id,
          title: submission.homework.title,
          created_at: submission.homework.created_at,
        },
        verification_result: submission.HomeworkResult[0] ?? null,
      },
    };
  }

  // ─── Get full verification data including file count ────────────────────────
  async getFullVerificationData(answerId: number) {
    const submission = await this.prisma.homeworkAnswerStudent.findUnique({
      where: { id: answerId },
      select: {
        id: true,
        title: true,
        file: true,
        status: true,
        created_at: true,
        students: {
          select: {
            id: true,
            first_name: true,
            last_name: true,
            phone: true,
            photo: true,
            email: true,
          },
        },
        homework: {
          select: {
            id: true,
            title: true,
            created_at: true,
          },
        },
        HomeworkResult: {
          orderBy: { created_at: 'desc' },
          take: 1,
          select: {
            id: true,
            score: true,
            comment: true,
            created_at: true,
          },
        },
      },
    });

    if (!submission) {
      throw new NotFoundException('Submission not found with this id');
    }

    // Count files (simple approach - assuming file field contains file count or we can parse it)
    const fileCount = submission.file ? 1 : 0;

    const statusLabel = {
      PENDING: 'Kutayabdi',
      ACCEPTED: 'Qabul qilingan',
      REJECTED: 'Qaytarilgan',
    }[submission.status] || submission.status;

    return {
      success: true,
      data: {
        id: submission.id,
        title: submission.title,
        file: submission.file,
        status: submission.status,
        status_label: statusLabel,
        submitted_at: submission.created_at,
        files_count: fileCount,
        student: {
          id: submission.students.id,
          first_name: submission.students.first_name,
          last_name: submission.students.last_name,
          full_name: `${submission.students.first_name} ${submission.students.last_name}`,
          phone: submission.students.phone,
          email: submission.students.email,
          photo: submission.students.photo,
        },
        homework: {
          id: submission.homework.id,
          title: submission.homework.title,
          created_at: submission.homework.created_at,
        },
        verification_result: submission.HomeworkResult[0] ?? null,
      },
    };
  }

  // ─── Check if a student already submitted a homework ────────────────────────
  async checkSubmission(homeworkId: number, studentId: number) {
    const submission = await this.prisma.homeworkAnswerStudent.findFirst({
      where: { homework_id: homeworkId, student_id: studentId },
      select: {
        id: true,
        title: true,
        file: true,
        status: true,
        created_at: true,
        HomeworkResult: {
          take: 1,
          select: { score: true, comment: true },
        },
      },
    });

    return {
      success: true,
      submitted: !!submission,
      data: submission ?? null,
    };
  }
}
