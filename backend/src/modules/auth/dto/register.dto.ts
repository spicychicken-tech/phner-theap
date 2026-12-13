import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { Transform } from "class-transformer";
import {
  IsEmail,
  IsIn,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  MinLength,
} from "class-validator";
import type { UserLanguage } from "../../../database/schemas";

export const STRONG_PASSWORD_REGEX =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,128}$/;

export const STRONG_PASSWORD_MESSAGE =
  "Password must be at least 8 characters and include uppercase, lowercase, a number, and a special character";

export const PHONE_REGEX = /^(?:\+[1-9]\d{7,14}|0[1-9]\d{7,9})$/;

export const PHONE_MESSAGE =
  "Phone number must be a valid Cambodian (0xxxxxxxx) or international (+855...) number";

export class RegisterDto {
  @ApiProperty({ example: "Sokha Chan" })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name!: string;

  @ApiProperty({ example: "sokha@example.com" })
  @IsEmail()
  @MaxLength(150)
  email!: string;

  @ApiProperty({ example: "StrongPass123!", minLength: 8 })
  @IsString()
  @MinLength(8, { message: STRONG_PASSWORD_MESSAGE })
  @MaxLength(128)
  @Matches(STRONG_PASSWORD_REGEX, { message: STRONG_PASSWORD_MESSAGE })
  password!: string;

  @ApiPropertyOptional({ example: "+855 12 345 678" })
  @IsOptional()
  @Transform(({ value }: { value: unknown }) =>
    typeof value === "string" ? value.replace(/[\s-]/g, "").trim() || undefined : value
  )
  @IsString()
  @MaxLength(20)
  @Matches(PHONE_REGEX, { message: PHONE_MESSAGE })
  phone?: string;

  @ApiPropertyOptional({ enum: ["en", "km"], default: "en" })
  @IsOptional()
  @IsIn(["en", "km"])
  language?: UserLanguage;
}
