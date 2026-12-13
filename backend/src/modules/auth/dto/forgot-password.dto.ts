import { ApiProperty } from "@nestjs/swagger";
import { IsEmail, MaxLength } from "class-validator";

export class ForgotPasswordDto {
  @ApiProperty({ example: "sokha@example.com" })
  @IsEmail()
  @MaxLength(150)
  email!: string;
}
