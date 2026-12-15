import { ApiPropertyOptional } from "@nestjs/swagger";
import { Transform, Type } from "class-transformer";
import {
  IsBoolean,
  IsIn,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  MinLength,
  ValidateIf,
  ValidateNested,
} from "class-validator";
import type { UserLanguage } from "../../../database/schemas";
import { PHONE_MESSAGE, PHONE_REGEX } from "../../auth/dto/register.dto";

export class UpdateNotificationPrefsDto {
  @ApiPropertyOptional({
    description: "Receive email alert when a guest replies to an invitation",
    example: true,
  })
  @IsOptional()
  @IsBoolean()
  rsvpReply?: boolean;

  @ApiPropertyOptional({
    description: "Receive scheduled event reminder emails",
    example: true,
  })
  @IsOptional()
  @IsBoolean()
  reminders?: boolean;
}

export class UpdateHostProfileDto {
  @ApiPropertyOptional({
    description: "Host display name",
    example: "Sokha Chan",
    minLength: 2,
    maxLength: 100,
  })
  @IsOptional()
  @Transform(({ value }: { value: unknown }) => (typeof value === "string" ? value.trim() : value))
  @IsString()
  @IsNotEmpty()
  @MinLength(2)
  @MaxLength(100)
  name?: string;

  @ApiPropertyOptional({
    description:
      "Cambodian (0xxxxxxxx) or international (+855...) phone number, or empty string to clear",
    example: "+85512345678",
  })
  @IsOptional()
  @Transform(({ value }: { value: unknown }) =>
    typeof value === "string" ? value.replace(/[\s-]/g, "").trim() : value
  )
  @IsString()
  @MaxLength(20)
  @ValidateIf((obj: UpdateHostProfileDto) => typeof obj.phone === "string" && obj.phone.length > 0)
  @Matches(PHONE_REGEX, { message: PHONE_MESSAGE })
  phone?: string;

  @ApiPropertyOptional({
    description: "Preferred account language for dashboard and emails",
    enum: ["en", "km"],
  })
  @IsOptional()
  @IsIn(["en", "km"])
  language?: UserLanguage;

  @ApiPropertyOptional({
    description: "Optional email notification preferences",
    type: UpdateNotificationPrefsDto,
  })
  @IsOptional()
  @ValidateNested()
  @Type(() => UpdateNotificationPrefsDto)
  notificationPrefs?: UpdateNotificationPrefsDto;
}
