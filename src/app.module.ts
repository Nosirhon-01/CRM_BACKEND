import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './core/database/prisma.module';
import { UsersModule } from './modules/users/users.module';
import { StudentsModule } from './modules/students/students.module';
import { TeachersModule } from './modules/teachers/teachers.module';
import { CoursesModule } from './modules/courses/courses.module';
import { GroupsModule } from './modules/groups/groups.module';
import { RoomsModule } from './modules/rooms/rooms.module';
import { AuthModule } from './modules/auth/auth.module';
import { ServeStaticModule } from '@nestjs/serve-static';
import { join } from "path"
import { LessonsModule } from './modules/lessons/lessons.module';
import { AttendanceModule } from './modules/attendance/attendance.module';
import { HomeworkModule } from './modules/homework/homework.module';
import { HomeworkAnswerModule } from './modules/homework-answer/homework-answer.module';
import { VideosModule } from './modules/videos/videos.module';
import { InitModule } from './init/init.module';
import { ExamsModule } from './modules/exams/exams.module';
import { KeepAliveModule } from './keep-alive/keep-alive.module';
import { SmsModule } from './modules/sms/sms.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true
    }),
    SmsModule,
    ServeStaticModule.forRoot({
      rootPath: join(process.cwd(),"src" ,"uploads"),
      serveRoot:"/files"
    })
    ,
    AuthModule,
    PrismaModule,
    UsersModule,
    StudentsModule,
    TeachersModule,
    CoursesModule,
    GroupsModule,
    RoomsModule,
    LessonsModule,
    AttendanceModule,
    HomeworkModule,
    HomeworkAnswerModule,
    VideosModule,
    InitModule,
    ExamsModule,
    KeepAliveModule
  ],
})
export class AppModule { }
