import { IsEmail, IsNotEmpty, IsString, Length, IsOptional, MinLength, Matches } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class SendOtpDto {
  @ApiProperty({ example: '998901234567' })
  @IsString()
  @IsNotEmpty()
  @Matches(/^(\+?998)?(90|91|93|94|95|97|98|99|88|33|20|50|55|77|78)\d{7}$/, {
    message: "Telefon raqami noto'g'ri formatda yoki qo'llab-quvvatlanmaydigan operator kodi",
  })
  phone: string;
}

export class VerifyOtpDto {
  @ApiProperty({ example: '998901234567' })
  @IsString()
  @IsNotEmpty()
  @Matches(/^(\+?998)?(90|91|93|94|95|97|98|99|88|33|20|50|55|77|78)\d{7}$/, {
    message: "Telefon raqami noto'g'ri formatda",
  })
  phone: string;

  @ApiProperty({ example: '123456' })
  @IsString()
  @Length(6, 6)
  code: string;
}

export class ChangePasswordDto {
  @ApiProperty({ example: '998901234567' })
  @IsString()
  @IsNotEmpty()
  @Matches(/^(\+?998)?(90|91|93|94|95|97|98|99|88|33|20|50|55|77|78)\d{7}$/, {
    message: "Telefon raqami noto'g'ri formatda",
  })
  phone: string;

  @ApiProperty({ example: 'newpassword123' })
  @IsString()
  @IsNotEmpty()
  @MinLength(8, { message: 'Parol kamida 8 ta belgidan iborat boʻlishi kerak' })
  @Matches(/^(?=.*[A-Za-z])(?=.*\d).{8,}$/, {
    message: 'Parol kamida bitta harf va bitta raqamdan tashkil topishi kerak',
  })
  password: string;

  @ApiProperty({ example: 'reset_token_here' })
  @IsString()
  @IsNotEmpty()
  resetToken: string;
}

export class ChangePasswordProfileDto {
  @ApiProperty({ example: 'oldpassword123' })
  @IsString()
  @IsNotEmpty()
  oldPassword: string;

  @ApiProperty({ example: 'newpassword123' })
  @IsString()
  @IsNotEmpty()
  @MinLength(8, { message: 'Parol kamida 8 ta belgidan iborat boʻlishi kerak' })
  @Matches(/^(?=.*[A-Za-z])(?=.*\d).{8,}$/, {
    message: 'Parol kamida bitta harf va bitta raqamdan tashkil topishi kerak',
  })
  newPassword: string;
}
