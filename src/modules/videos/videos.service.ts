import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/core/database/prisma.service';
import { CreateVideoDto } from './dto/create-video.dto';

@Injectable()
export class VideosService {
  constructor(private prisma: PrismaService) {}

  async getGroupVideos(groupId: number, params?: any) {
    const { page = 1, limit = 10, search = '', status = '' } = params || {};
    const skip = (page - 1) * limit;

    const where: any = {
      group_id: groupId,
    };

    if (search) {
      where.OR = [
        { videoName: { contains: search, mode: 'insensitive' } },
        { lessonName: { contains: search, mode: 'insensitive' } },
      ];
    }

    if (status) {
      where.status = status;
    }

    const videos = await this.prisma.video.findMany({
      where,
      skip,
      take: limit,
      orderBy: { uploadedAt: 'desc' },
    });

    const total = await this.prisma.video.count({ where });

    return {
      success: true,
      data: videos.map(v => ({
        ...v,
        size: v.size ? v.size.toString() : null
      })),
      total,
      page,
      limit,
    };
  }

  async getVideoById(groupId: number, videoId: number) {
    const video = await this.prisma.video.findFirst({
      where: {
        id: videoId,
        group_id: groupId,
      },
    });

    if (!video) {
      return {
        success: false,
        message: 'Video topilmadi',
      };
    }

    return {
      success: true,
      data: {
        ...video,
        size: video.size ? video.size.toString() : null
      },
    };
  }

  async createVideo(groupId: number, dto: CreateVideoDto) {
    try {
      const video = await this.prisma.video.create({
        data: {
          group_id: groupId,
          lesson_id: dto.lesson_id,
          videoName: dto.videoName,
          lessonName: dto.lessonName,
          status: dto.status || 'Tayyor',
          size: dto.size ? BigInt(dto.size) : null,
          videoUrl: dto.videoUrl,
        },
      });

      return {
        success: true,
        data: {
          ...video,
          size: video.size ? video.size.toString() : null
        },
        message: 'Video muvaffaqiyatli qo\'shildi',
      };
    } catch (error) {
      console.error('Error creating video:', error);
      return {
        success: false,
        message: 'Videoni qo\'shishda xatolik yuz berdi',
      };
    }
  }

  async deleteVideo(groupId: number, videoId: number) {
    try {
      const video = await this.prisma.video.findFirst({
        where: {
          id: videoId,
          group_id: groupId,
        },
      });

      if (!video) {
        return {
          success: false,
          message: 'Video topilmadi',
        };
      }

      await this.prisma.video.delete({
        where: { id: videoId },
      });

      return {
        success: true,
        message: 'Video muvaffaqiyatli o\'chirildi',
      };
    } catch (error) {
      console.error('Error deleting video:', error);
      return {
        success: false,
        message: 'Videoni o\'chirishda xatolik yuz berdi',
      };
    }
  }

  async updateVideo(groupId: number, videoId: number, dto: Partial<CreateVideoDto>) {
    try {
      const video = await this.prisma.video.findFirst({
        where: {
          id: videoId,
          group_id: groupId,
        },
      });

      if (!video) {
        return {
          success: false,
          message: 'Video topilmadi',
        };
      }

      const updateData: any = {};
      if (dto.videoName) updateData.videoName = dto.videoName;
      if (dto.lessonName) updateData.lessonName = dto.lessonName;
      if (dto.status) updateData.status = dto.status;
      if (dto.videoUrl) updateData.videoUrl = dto.videoUrl;
      if (dto.size) updateData.size = BigInt(dto.size);

      const updatedVideo = await this.prisma.video.update({
        where: { id: videoId },
        data: updateData,
      });

      return {
        success: true,
        data: {
          ...updatedVideo,
          size: updatedVideo.size ? updatedVideo.size.toString() : null
        },
        message: 'Video muvaffaqiyatli yangilandi',
      };
    } catch (error) {
      console.error('Error updating video:', error);
      return {
        success: false,
        message: 'Videoni yangilashda xatolik yuz berdi',
      };
    }
  }
}
