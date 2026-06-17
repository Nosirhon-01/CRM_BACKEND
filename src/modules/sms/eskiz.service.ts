import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios, { AxiosInstance } from 'axios';
import { SMS_TEMPLATES } from './sms-templates.constant';

@Injectable()
export class EskizService implements OnModuleInit {
  private readonly logger = new Logger(EskizService.name);
  private axiosInstance: AxiosInstance;
  private token: string | null = null;

  constructor(private configService: ConfigService) {
    this.axiosInstance = axios.create({
      baseURL: 'https://notify.eskiz.uz/api',
    });
  }

  async onModuleInit() {
    this.logger.log('Initializing Eskiz SMS Service...');
    
    // Check if environment variables are present on startup
    const email = this.configService.get<string>('ESKIZ_EMAIL');
    const password = this.configService.get<string>('ESKIZ_PASSWORD');

    if (!email || !password) {
      this.logger.error('CRITICAL: ESKIZ_EMAIL or ESKIZ_PASSWORD is NOT DEFINED in .env file!');
      return;
    }

    await this.login();
  }

  /**
   * Normalizes phone number to 998901234567 format
   */
  normalizePhone(phone: string): string {
    const cleaned = phone.replace(/\D/g, '');
    
    // If it's a 9-digit number (e.g., 901234567), prepend 998
    if (cleaned.length === 9) {
      return `998${cleaned}`;
    }
    
    // If it's a 12-digit number starting with 998, it's already correct
    if (cleaned.length === 12 && cleaned.startsWith('998')) {
      return cleaned;
    }

    // Handles cases like 8901234567 (local format)
    if (cleaned.length === 10 && cleaned.startsWith('8')) {
        return `998${cleaned.substring(1)}`;
    }
    
    return cleaned;
  }

  private async login() {
    const email = this.configService.get<string>('ESKIZ_EMAIL');
    const password = this.configService.get<string>('ESKIZ_PASSWORD');

    if (!email || !password) {
      this.logger.error('Cannot login: ESKIZ_EMAIL or ESKIZ_PASSWORD is missing');
      return;
    }

    try {
      const response = await this.axiosInstance.post('/auth/login', {
        email,
        password,
      });

      if (response.data?.data?.token) {
        this.token = response.data.data.token;
        this.logger.log('Successfully authenticated with Eskiz API');
      } else {
        this.logger.error('Failed to get token from Eskiz: Invalid response structure');
      }
    } catch (error: any) {
      const status = error.response?.status;
      const message = error.response?.data?.message || error.message;
      this.logger.error(`Eskiz Login Failed [${status}]: ${message}`);
    }
  }

  private get isDevelopment(): boolean {
    return process.env.NODE_ENV === 'development';
  }

  /**
   * Specialized method for OTP SMS with development-mode fallback
   */
  async sendOtpSms(phone: string, code: string) {
    const message = SMS_TEMPLATES.OTP_MESSAGE(code);
    
    this.logger.debug(`[OTP Template Check]`);
    this.logger.debug(`Message being sent: "${message}"`);
    
    const success = await this.sendSms(phone, message);
    
    if (!success && this.isDevelopment) {
      this.logger.warn(`[DEV OTP FALLBACK] Phone: ${this.normalizePhone(phone)} Code: ${code}`);
    }
  }

  /**
   * Specialized method for Welcome SMS with development-mode fallback
   */
  async sendWelcomeSms(phone: string, password: string, message: string) {
    const success = await this.sendSms(phone, message);
    
    if (!success && this.isDevelopment) {
      this.logger.warn(`[DEV PASSWORD] Phone: ${this.normalizePhone(phone)} Password: ${password}`);
    }
  }

  async sendSms(phone: string, message: string): Promise<boolean> {
    const mobile_phone = this.normalizePhone(phone);

    // If we're in development, we can also log the intent
    if (this.isDevelopment) {
        this.logger.log(`Attempting to send SMS to ${mobile_phone}...`);
    }

    if (!this.token) {
      this.logger.warn('SMS target: ' + mobile_phone + ' | SMS not sent: Eskiz service not authenticated (Token is null)');
      await this.login();
      if (!this.token) return false;
    }
    
    try {
      const payload = {
        mobile_phone,
        message,
        from: '4546', // Default nickname for Eskiz
      };

      this.logger.log(`Eskiz API Request Payload: ${JSON.stringify(payload)}`);

      const response = await this.postWithRetry('/message/sms/send', payload);
      
      this.logger.log(`Eskiz API Response: ${JSON.stringify(response.data)}`);
      this.logger.log(`SMS successfully sent to ${mobile_phone}`);
      return true;
    } catch (error: any) {
      const respData = error.response?.data ? JSON.stringify(error.response.data) : 'No response data';
      const status = error.response?.status || 'Unknown Status';
      
      this.logger.error(`--- ESKIZ API ERROR AUDIT ---`);
      this.logger.error(`Status: ${status}`);
      this.logger.error(`Sent Message: "${message}"`);
      this.logger.error(`Phone: ${mobile_phone}`);
      this.logger.error(`Response Data: ${respData}`);
      this.logger.error(`-----------------------------`);
      
      return false;
    }
  }

  private async postWithRetry(url: string, data: any, retry = true): Promise<any> {
    try {
      return await this.axiosInstance.post(url, data, {
        headers: {
          Authorization: `Bearer ${this.token}`,
        },
      });
    } catch (error: any) {
      if (error.response?.status === 401 && retry) {
        this.logger.warn('Eskiz token expired or invalid, attempting to refresh token...');
        await this.login();
        if (this.token) {
          return this.postWithRetry(url, data, false);
        }
      }
      throw error;
    }
  }
}
