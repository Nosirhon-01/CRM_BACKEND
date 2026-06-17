import { Body, Controller, Post, UseGuards, Req } from '@nestjs/common';
import { AuthGuard } from 'src/common/guards/jwt-auth.guard';
import { LoginDto } from './dto/login.dto';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { SendOtpDto, VerifyOtpDto, ChangePasswordDto, ChangePasswordProfileDto } from './dto/auth.dto';
import { ApiTags, ApiOperation } from '@nestjs/swagger';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
    constructor(private readonly authService : AuthService){}

    @Post("login")
    @ApiOperation({ summary: 'Tizimga kirish' })
    userLogin(@Body() payload : LoginDto){
        return this.authService.userLogin(payload)
    }

    @Post('register')
    @ApiOperation({ summary: 'Ro\'yxatdan o\'tish (Student sifatida)' })
    userRegister(@Body() payload: RegisterDto) {
        return this.authService.userRegister(payload)
    }

    @Post('send-otp')
    @ApiOperation({ summary: 'OTP kod yuborish' })
    sendOtp(@Body() payload: SendOtpDto) {
        return this.authService.sendOtp(payload);
    }

    @Post('verify-otp')
    @ApiOperation({ summary: 'OTP kodni tasdiqlash' })
    verifyOtp(@Body() payload: VerifyOtpDto) {
        return this.authService.verifyOtp(payload);
    }

    @Post('change-password')
    @ApiOperation({ summary: 'Parolni yangilash (Forgot password)' })
    changePassword(@Body() payload: ChangePasswordDto) {
        return this.authService.changePassword(payload);
    }

    @UseGuards(AuthGuard)
    @Post('change-password-profile')
    @ApiOperation({ summary: 'Parolni yangilash (Authenticated user)' })
    changePasswordProfile(@Body() payload: ChangePasswordProfileDto, @Req() req: any) {
        return this.authService.changePasswordProfile(payload, req.user);
    }
}
