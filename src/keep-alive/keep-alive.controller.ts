import { Controller, Get } from '@nestjs/common';

@Controller('health')
export class KeepAliveController {
  @Get()
  health() {
    return {
      success: true,
      status: 'ok',
      uptime: process.uptime(),
      timestamp: new Date().toISOString(),
    };
  }
}
