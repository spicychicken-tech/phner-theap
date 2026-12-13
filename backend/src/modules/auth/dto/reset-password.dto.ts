import { ApiProperty } from "@nestjs/swagger";
import {
  IsEmail,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  MinLength,
} from "class-validator";

const STRONG_PASSWORD_REGEX =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/;

export class ResetPasswordDto {
  @ApiProperty({ example: "host@phnertheap.com", required: false })
  @IsOptional()
  @IsEmail()
  email?: string;

  @ApiProperty({ example: "482910", required: false })
  @IsOptional()
  @IsString()
  @Matches(/^\d{6}$/, { message: "Verification code must be 6 digits" })
  code?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  token?: string;

  @ApiProperty({ example: "NewStrongPass!9" })
  @IsString()
  @MinLength(8)
  @MaxLength(128)
  @Matches(STRONG_PASSWORD_REGEX, {
    message:
      "Password must include uppercase, lowercase, a number, and a special character",
  })
  newPassword!: string;
}
