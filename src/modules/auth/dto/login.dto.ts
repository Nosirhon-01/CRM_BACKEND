import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger"
import { IsEmail, IsNotEmpty, IsOptional, IsString } from "class-validator"

export class LoginDto {
    @ApiProperty({ example: "email@gmail.com yoki 998901234567" })
    @IsString()
    @IsNotEmpty()
    email: string

    @ApiPropertyOptional({example:"[PASSWORD]"})
    @IsString()
    @IsNotEmpty()
    password: string
}