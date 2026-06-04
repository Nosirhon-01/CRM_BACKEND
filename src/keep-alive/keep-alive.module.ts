import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { KeepAliveController } from './keep-alive.controller';
import { KeepAliveService } from './keep-alive.service';

@Module({
  imports: [ConfigModule],
  controllers: [KeepAliveController],
  providers: [KeepAliveService],
})
export class KeepAliveModule {}
