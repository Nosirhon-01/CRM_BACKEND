import {
  Injectable,
  Logger,
  OnModuleDestroy,
  OnModuleInit,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class KeepAliveService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(KeepAliveService.name);
  private timer?: NodeJS.Timeout;

  constructor(private readonly configService: ConfigService) {}

  onModuleInit() {
    const url = this.configService.get<string>('KEEP_ALIVE_URL')?.trim();

    if (!url) {
      this.logger.log('KEEP_ALIVE_URL is not set. Self-ping is disabled.');
      return;
    }

    const intervalMinutes = this.getIntervalMinutes();
    const intervalMs = intervalMinutes * 60 * 1000;

    this.logger.log(
      `Self-ping enabled: ${url} every ${intervalMinutes} minute(s).`,
    );

    const firstPing = setTimeout(() => void this.ping(url), 30 * 1000);
    firstPing.unref?.();

    this.timer = setInterval(() => void this.ping(url), intervalMs);
    this.timer.unref?.();
  }

  onModuleDestroy() {
    if (this.timer) {
      clearInterval(this.timer);
    }
  }

  private getIntervalMinutes() {
    const value = Number(
      this.configService.get<string>('KEEP_ALIVE_INTERVAL_MINUTES'),
    );

    return Number.isFinite(value) && value > 0 ? value : 10;
  }

  private async ping(url: string) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10 * 1000);
    timeout.unref?.();

    try {
      const response = await fetch(url, {
        method: 'GET',
        signal: controller.signal,
      });

      if (!response.ok) {
        this.logger.warn(`Self-ping returned ${response.status}.`);
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      this.logger.warn(`Self-ping failed: ${message}`);
    } finally {
      clearTimeout(timeout);
    }
  }
}
