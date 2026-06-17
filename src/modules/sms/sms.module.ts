import { Module, Global } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { EskizService } from './eskiz.service';

@Global()
@Module({
  imports: [ConfigModule],
  providers: [EskizService],
  exports: [EskizService],
})
export class SmsModule {}
