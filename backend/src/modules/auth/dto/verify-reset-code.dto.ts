import { ApiProperty } from "@nestjs/swagger";
import { IsEmail, IsString, Matches } from "class-validator";

export class VerifyResetCodeDto {
  @ApiProperty({ example: "host@phnertheap.com" })
  @IsEmail()
  email!: string;

  @ApiProperty({ example: "482910" })
  @IsString()
  @Matches(/^\d{6}$/, { message: "Verification code must be 6 digits" })
  code!: string;
}
