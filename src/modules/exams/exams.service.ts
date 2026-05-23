import { Injectable, NotFoundException } from '@nestjs/common';
import { Status, StudentStatus } from '@prisma/client';
import { PrismaService } from '../../core/database/prisma.service';
import { CreateExamDto } from './dto/create-exam.dto';

@Injectable()
export class ExamsService {
  constructor(private prisma: PrismaService) {}

  async create(groupId: number, dto: CreateExamDto) {
    const group = await (this.prisma as any).group.findUnique({ where: { id: groupId } });
    if (!group) throw new NotFoundException('Group not found');

    return (this.prisma as any).exam.create({
      data: {
        group_id: groupId,
        lesson_id: dto.lesson_id || null,
        title: dto.title,
        exam_date: new Date(dto.exam_date),
        duration_minutes: dto.duration_minutes,
        max_score: dto.max_score || 100,
        status: 'PENDING',
      },
    });
  }

  async findAllByGroupId(groupId: number) {
    return (this.prisma as any).exam.findMany({
      where: { group_id: groupId },
      include: {
        lesson: {
          select: {
            id: true,
            topic: true,
            lesson_date: true,
          }
        }
      },
      orderBy: { exam_date: 'desc' },
    });
  }

  async findSubmissions(groupId: number, examId: number) {
    const exam = await (this.prisma as any).exam.findFirst({
      where: {
        id: examId,
        group_id: groupId,
      },
      include: {
        lesson: {
          select: {
            id: true,
            topic: true,
            lesson_date: true,
          },
        },
      },
    });

    if (!exam) throw new NotFoundException('Exam not found');

    const studentGroups = await this.prisma.studentGroup.findMany({
      where: {
        group_id: groupId,
        status: Status.active,
        students: {
          status: StudentStatus.active,
        },
      },
      include: {
        students: {
          select: {
            id: true,
            first_name: true,
            last_name: true,
            phone: true,
            email: true,
            photo: true,
          },
        },
      },
      orderBy: {
        id: 'asc',
      },
    });

    const notSubmitted = studentGroups.map((studentGroup) => ({
      id: studentGroup.students.id,
      student: studentGroup.students,
      status: 'NOT_DONE',
      submitted_at: null,
      checked_at: null,
      score: null,
      comment: null,
      files_count: 0,
      answer_text: null,
    }));

    return {
      success: true,
      data: {
        exam,
        submissions: [],
        notSubmitted,
        summary: {
          pending: 0,
          rejected: 0,
          accepted: 0,
          notDone: notSubmitted.length,
        },
      },
    };
  }

  async update(id: number, dto: Partial<CreateExamDto>) {
    const exam = await (this.prisma as any).exam.findUnique({ where: { id } });
    if (!exam) throw new NotFoundException('Exam not found');

    return (this.prisma as any).exam.update({
      where: { id },
      data: {
        lesson_id: dto.lesson_id !== undefined ? dto.lesson_id : undefined,
        title: dto.title !== undefined ? dto.title : undefined,
        exam_date: dto.exam_date ? new Date(dto.exam_date) : undefined,
        duration_minutes: dto.duration_minutes !== undefined ? dto.duration_minutes : undefined,
        max_score: dto.max_score !== undefined ? dto.max_score : undefined,
      },
    });
  }

  async remove(id: number) {
    const exam = await (this.prisma as any).exam.findUnique({ where: { id } });
    if (!exam) throw new NotFoundException('Exam not found');

    return (this.prisma as any).exam.delete({
      where: { id },
    });
  }

  async joinExam(examId: number, studentId: number) {
    const exam = await (this.prisma as any).exam.findUnique({ where: { id: examId } });
    if (!exam) throw new NotFoundException('Imtihon topilmadi');

    const student = await this.prisma.student.findUnique({ where: { id: studentId } });
    if (!student) throw new NotFoundException('Talaba topilmadi');

    // Tekshirish - talaba allaqachon qatnashyaptimi
    const existing = await (this.prisma as any).examSubmission.findUnique({
      where: {
        exam_id_student_id: {
          exam_id: examId,
          student_id: studentId,
        },
      },
    });

    if (existing) {
      return {
        success: true,
        message: 'Talaba allaqachon imtihonga qatnashmoqda',
        data: existing,
      };
    }

    // Yangi qatnashuvni yaratish - status WAITING
    const submission = await (this.prisma as any).examSubmission.create({
      data: {
        exam_id: examId,
        student_id: studentId,
        status: 'WAITING',
      },
      include: {
        exam: {
          select: {
            id: true,
            title: true,
            exam_date: true,
            duration_minutes: true,
            max_score: true,
          },
        },
        student: {
          select: {
            id: true,
            first_name: true,
            last_name: true,
            email: true,
            phone: true,
          },
        },
      },
    });

    return {
      success: true,
      message: 'Talaba imtihonga muvaffaqiyatli qatnashdi',
      data: submission,
    };
  }

  async getExamParticipants(examId: number) {
    const exam = await (this.prisma as any).exam.findUnique({ where: { id: examId } });
    if (!exam) throw new NotFoundException('Imtihon topilmadi');

    const submissions = await (this.prisma as any).examSubmission.findMany({
      where: { exam_id: examId },
      include: {
        student: {
          select: {
            id: true,
            first_name: true,
            last_name: true,
            email: true,
            phone: true,
            photo: true,
          },
        },
      },
      orderBy: { created_at: 'desc' },
    });

    return {
      success: true,
      exam,
      participants: submissions,
      summary: {
        total: submissions.length,
        waiting: submissions.filter((s: any) => s.status === 'WAITING').length,
        inProgress: submissions.filter((s: any) => s.status === 'IN_PROGRESS').length,
        submitted: submissions.filter((s: any) => s.status === 'SUBMITTED').length,
        reviewed: submissions.filter((s: any) => s.status === 'REVIEWED').length,
      },
    };
  }
}
