import {
  Controller,
  Get,
  Post,
  Delete,
  Patch,
  Param,
  Body,
  Query,
  ParseIntPipe,
  UseGuards,
  UseInterceptors,
  UploadedFile,
  BadRequestException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname, join } from 'path';
import { VideosService } from './videos.service';
import { CreateVideoDto } from './dto/create-video.dto';
import { AuthGuard } from 'src/common/guards/jwt-auth.guard';
import { RolesGuard } from 'src/common/guards/role.guard';
import { Roles } from 'src/common/decorators/role';
import { Role } from '@prisma/client';
import { ApiBearerAuth, ApiOperation, ApiConsumes, ApiBody } from '@nestjs/swagger';

@ApiBearerAuth()
@Controller('groups/:groupId/videos')
export class VideosController {
  constructor(private readonly videosService: VideosService) {}

  @ApiOperation({ summary: 'Get all videos for a group' })
  @UseGuards(AuthGuard)
  @Get()
  getGroupVideos(
    @Param('groupId', ParseIntPipe) groupId: number,
    @Query() params: any,
  ) {
    return this.videosService.getGroupVideos(groupId, params);
  }

  @ApiOperation({ summary: 'Get a single video' })
  @UseGuards(AuthGuard)
  @Get(':videoId')
  getVideoById(
    @Param('groupId', ParseIntPipe) groupId: number,
    @Param('videoId', ParseIntPipe) videoId: number,
  ) {
    return this.videosService.getVideoById(groupId, videoId);
  }

  @ApiOperation({ summary: 'Upload a video file and create video record' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: { type: 'string', format: 'binary' },
        lesson_id: { type: 'number' },
        videoName: { type: 'string' },
        lessonName: { type: 'string' },
        status: { type: 'string' },
      },
    },
  })
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(Role.SUPERADMIN, Role.ADMIN, Role.TEACHER)
  @Post('upload')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: join(process.cwd(), 'src', 'uploads', 'videos'),
        filename: (_req, file, cb) => {
          const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
          cb(null, uniqueSuffix + extname(file.originalname));
        },
      }),
      fileFilter: (_req, file, cb) => {
        const allowed = ['.mp4', '.webm', '.mpeg', '.avi', '.mkv', '.m4v', '.ogm', '.mov', '.mpg'];
        const ext = extname(file.originalname).toLowerCase();
        if (allowed.includes(ext)) {
          cb(null, true);
        } else {
          cb(new BadRequestException("Fayl formati noto'g'ri!"), false);
        }
      },
      limits: { fileSize: 5 * 1024 * 1024 * 1024 }, // 5 GB
    }),
  )
  uploadVideoFile(
    @Param('groupId', ParseIntPipe) groupId: number,
    @UploadedFile() file: Express.Multer.File,
    @Body() body: any,
  ) {
    if (!file) {
      throw new BadRequestException('Video fayl yuklanmadi');
    }
    const videoUrl = `/uploads/videos/${file.filename}`;
    const dto: CreateVideoDto = {
      lesson_id: parseInt(body.lesson_id),
      videoName: body.videoName || file.originalname,
      lessonName: body.lessonName || '',
      status: body.status || 'Tayyor',
      size: file.size,
      videoUrl,
    };
    return this.videosService.createVideo(groupId, dto);
  }

  @ApiOperation({ summary: 'Create a new video (URL only)' })
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(Role.SUPERADMIN, Role.ADMIN, Role.TEACHER)
  @Post()
  createVideo(
    @Param('groupId', ParseIntPipe) groupId: number,
    @Body() dto: CreateVideoDto,
  ) {
    return this.videosService.createVideo(groupId, dto);
  }

  @ApiOperation({ summary: 'Update a video' })
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(Role.SUPERADMIN, Role.ADMIN, Role.TEACHER)
  @Patch(':videoId')
  updateVideo(
    @Param('groupId', ParseIntPipe) groupId: number,
    @Param('videoId', ParseIntPipe) videoId: number,
    @Body() dto: Partial<CreateVideoDto>,
  ) {
    return this.videosService.updateVideo(groupId, videoId, dto);
  }

  @ApiOperation({ summary: 'Delete a video' })
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(Role.SUPERADMIN, Role.ADMIN, Role.TEACHER)
  @Delete(':videoId')
  deleteVideo(
    @Param('groupId', ParseIntPipe) groupId: number,
    @Param('videoId', ParseIntPipe) videoId: number,
  ) {
    return this.videosService.deleteVideo(groupId, videoId);
  }
}
