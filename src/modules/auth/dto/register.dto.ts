import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsOptional, IsString, Matches } from 'class-validator';

export class RegisterDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  first_name: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  last_name?: string;

  @ApiProperty()
  @IsEmail()
  email: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  @Matches(/^(\+?998)?(90|91|93|94|95|97|98|99|88|33|20|50|55|77|78)\d{7}$/, {
    message: "Telefon raqami noto'g'ri formatda",
  })
  phone: string;


  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  address?: string;
}

