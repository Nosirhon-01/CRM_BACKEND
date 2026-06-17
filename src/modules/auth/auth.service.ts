import { ConflictException, Injectable, UnauthorizedException, BadRequestException } from '@nestjs/common';
import { PrismaService } from 'src/core/database/prisma.service';
import { LoginDto } from './dto/login.dto';
import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';
import { Role } from '@prisma/client';
import { RegisterDto } from './dto/register.dto';
import { EskizService } from '../sms/eskiz.service';
import { SendOtpDto, VerifyOtpDto, ChangePasswordDto } from './dto/auth.dto';
import { SMS_TEMPLATES } from '../sms/sms-templates.constant';

@Injectable()
export class AuthService {
    constructor(
        private prisma: PrismaService,
        private jwtService: JwtService,
        private eskizService: EskizService
    ) { }

    async userLogin(payload: LoginDto) {
        if (!payload.email) {
            throw new UnauthorizedException('Email yoki telefon raqamingizni kiriting')
        }

        const identifier = payload.email.trim();
        const normalizedIdentifier = this.eskizService.normalizePhone(identifier);

        // Try to find in User (Admin)
        let existUser: any = await this.prisma.user.findFirst({
            where: {
                OR: [
                    { email: identifier },
                    { phone: identifier },
                    { phone: normalizedIdentifier }
                ]
            }
        })

        // Try to find in Teacher
        if (!existUser) {
            const existTeacher = await this.prisma.teacher.findFirst({
                where: {
                    OR: [
                        { email: identifier },
                        { phone: identifier },
                        { phone: normalizedIdentifier }
                    ]
                }
            });
            
            if (existTeacher) {
                 existUser = { ...existTeacher, role: Role.TEACHER };
            }
        }
        
        // Try to find in Student
        if (!existUser) {
            const existStudent = await this.prisma.student.findFirst({
                where: {
                    OR: [
                        { email: identifier },
                        { phone: identifier },
                        { phone: normalizedIdentifier }
                    ]
                }
            });
            
            if (existStudent) {
                 existUser = { ...existStudent, role: Role.STUDENT };
            }
        }

        if (!existUser) {
            throw new UnauthorizedException("Email/Telefon yoki parol noto'g'ri")
        }
        const isMatch = await bcrypt.compare(payload.password, existUser.password)
        if (!isMatch) {
            throw new UnauthorizedException("Email yoki parol noto'g'ri")
        }

        return {
            success: true,
            message: "You're logged",
            accessToken: this.jwtService.sign({ id: existUser.id, email: existUser.email, role: existUser.role }),
            user: {
                id: existUser.id,
                email: existUser.email,
                role: existUser.role,
                first_name: existUser.first_name,
                last_name: existUser.last_name,
                coin: existUser.coin || 0
            }
        }
    }

    async userRegister(payload: RegisterDto) {
        const normalizedPhone = this.eskizService.normalizePhone(payload.phone!);
        
        // 1. Check in Student table
        const existsInStudent = await this.prisma.student.findFirst({
            where: {
                OR: [
                    { email: payload.email },
                    { phone: normalizedPhone },
                    { phone: payload.phone! }
                ]
            }
        });

        if (existsInStudent) {
            throw new ConflictException('Student allaqachon ro\'yxatdan o\'tgan (email yoki telefon band)');
        }

        // 2. Check in Teacher table (optional but safe)
        const existsInTeacher = await this.prisma.teacher.findFirst({
            where: {
                OR: [
                    { email: payload.email },
                    { phone: normalizedPhone }
                ]
            }
        });

        if (existsInTeacher) {
            throw new ConflictException('Ushbu ma\'lumotlar bilan o\'qituvchi allaqachon mavjud');
        }

        // 3. Check in User (Admin) table
        const existsInUser = await this.prisma.user.findFirst({
            where: {
                OR: [
                    { email: payload.email },
                    { phone: normalizedPhone }
                ]
            }
        });

        if (existsInUser) {
            throw new ConflictException('Ushbu ma\'lumotlar bilan admin allaqachon mavjud');
        }

        // Generate a random 8-character temporary password
        const temporaryPassword = Math.random().toString(36).slice(-8);
        const hashPass = await bcrypt.hash(temporaryPassword, 10)
        
        const student = await this.prisma.student.create({
            data: {
                first_name: payload.first_name,
                last_name: payload.last_name || payload.first_name,
                email: payload.email,
                phone: normalizedPhone,
                address: payload.address || 'Manzil kiritilmagan',
                password: hashPass,
                birth_date: new Date(),
            }
        })

        // Send Welcome SMS with Temporary Password
        const smsMessage = SMS_TEMPLATES.WELCOME_MESSAGE(normalizedPhone, temporaryPassword);
        await this.eskizService.sendWelcomeSms(normalizedPhone, temporaryPassword, smsMessage);

        return {
            success: true,
            message: "Ro'yxatdan o'tish muvaffaqiyatli. Login va temporary parol SMS orqali yuborildi.",
            user: {
                id: student.id,
                email: student.email,
                role: Role.STUDENT,
                first_name: student.first_name,
                last_name: student.last_name
            }
        }
    }

    async sendOtp(payload: SendOtpDto) {
        const normalizedPhone = this.eskizService.normalizePhone(payload.phone);
        const student = await this.prisma.student.findUnique({
            where: { phone: normalizedPhone }
        });

        if (!student) {
            throw new BadRequestException('Bunday telefon raqamli talaba topilmadi');
        }

        // Rate limiting: 60 seconds cooldown
        const lastOtp = await this.prisma.otp.findFirst({
            where: { phone: normalizedPhone },
            orderBy: { created_at: 'desc' }
        });

        if (lastOtp && (Date.now() - new Date(lastOtp.created_at).getTime() < 60000)) {
            throw new BadRequestException('OTP qayta yuborish uchun 1 daqiqa kuting');
        }

        const code = Math.floor(100000 + Math.random() * 900000).toString();
        const expires_at = new Date(Date.now() + 5 * 60 * 1000); // 5 minutes

        await this.prisma.otp.create({
            data: {
                phone: normalizedPhone,
                code,
                expires_at,
            }
        });

        await this.eskizService.sendOtpSms(normalizedPhone, code);

        return {
            success: true,
            message: 'Tasdiqlash kodi SMS orqali yuborildi'
        };
    }

    async verifyOtp(payload: VerifyOtpDto) {
        const normalizedPhone = this.eskizService.normalizePhone(payload.phone);
        const otp = await this.prisma.otp.findFirst({
            where: {
                phone: normalizedPhone,
                code: payload.code,
                verified: false,
                used: false,
                expires_at: { gt: new Date() }
            },
            orderBy: { created_at: 'desc' }
        });

        if (!otp) {
            throw new BadRequestException('Kod noto\'g\'ri, muddati o\'tgan yoki allaqachon ishlatilgan');
        }

        const resetToken = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);

        await this.prisma.otp.update({
            where: { id: otp.id },
            data: { 
                verified: true,
                reset_token: resetToken
            }
        });

        return {
            success: true,
            message: 'Kod tasdiqlandi',
            resetToken
        };
    }

    async changePassword(payload: ChangePasswordDto) {
        const normalizedPhone = this.eskizService.normalizePhone(payload.phone);
        const otp = await this.prisma.otp.findFirst({
            where: {
                phone: normalizedPhone,
                reset_token: payload.resetToken,
                verified: true,
                used: false
            },
            orderBy: { created_at: 'desc' }
        });

        if (!otp) {
            throw new BadRequestException('Iltimos, avval telefon raqamingizingizni OTP orqali tasdiqlang yoki reset token noto\'g\'ri');
        }

        const hashPass = await bcrypt.hash(payload.password, 10);

        await this.prisma.student.update({
            where: { phone: normalizedPhone },
            data: { password: hashPass }
        });

        // OTP security: mark as used and unverified after use
        await this.prisma.otp.update({
            where: { id: otp.id },
            data: { 
                used: true,
                verified: false,
                reset_token: null 
            }
        });

        return {
            success: true,
            message: 'Parol muvaffaqiyatli yangilandi'
        };
    }

    async changePasswordProfile(payload: any, user: any) {
        const { oldPassword, newPassword } = payload;
        
        let dbUser: any;
        if (user.role === Role.STUDENT) {
            dbUser = await this.prisma.student.findUnique({ where: { id: user.id } });
        } else if (user.role === Role.TEACHER) {
            dbUser = await this.prisma.teacher.findUnique({ where: { id: user.id } });
        } else {
            dbUser = await this.prisma.user.findUnique({ where: { id: user.id } });
        }

        if (!dbUser) {
            throw new UnauthorizedException('Foydalanuvchi topilmadi');
        }

        const isMatch = await bcrypt.compare(oldPassword, dbUser.password);
        if (!isMatch) {
            throw new BadRequestException('Eski parol notoʻgʻri');
        }

        const hashPass = await bcrypt.hash(newPassword, 10);

        if (user.role === Role.STUDENT) {
            await this.prisma.student.update({ where: { id: user.id }, data: { password: hashPass } });
        } else if (user.role === Role.TEACHER) {
            await this.prisma.teacher.update({ where: { id: user.id }, data: { password: hashPass } });
        } else {
            await this.prisma.user.update({ where: { id: user.id }, data: { password: hashPass } });
        }

        return {
            success: true,
            message: 'Parol muvaffaqiyatli oʻzgartirildi'
        };
    }
}
