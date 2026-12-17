import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { Transform } from "class-transformer";
import {
  IsDateString,
  IsNotEmpty,
  IsString,
  Matches,
  MaxLength,
  ValidateIf,
} from "class-validator";

export function trimText({ value }: { value: unknown }) {
  return typeof value === "string" ? value.trim() : value;
}

const time = /^(?:[01]\d|2[0-3]):[0-5]\d$/;

export class InvitationEventDto {
  @ApiProperty({ maxLength: 100 })
  @Transform(trimText)
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  eventName!: string;

  @ApiProperty({ format: "date" })
  @Matches(/^\d{4}-\d{2}-\d{2}$/)
  @IsDateString({ strict: true })
  eventDate!: string;

  @ApiProperty({ example: "17:00" })
  @Matches(time)
  startTime!: string;

  @ApiPropertyOptional({ example: "20:00" })
  @ValidateIf((_, value) => value !== undefined)
  @Matches(time)
  endTime?: string;

  @ApiProperty({ maxLength: 150 })
  @Transform(trimText)
  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  venueName!: string;

  @ApiPropertyOptional({ maxLength: 255 })
  @ValidateIf((_, value) => value !== undefined)
  @Transform(trimText)
  @IsString()
  @MaxLength(255)
  address?: string;

  @ApiPropertyOptional({ maxLength: 50 })
  @ValidateIf((_, value) => value !== undefined)
  @Transform(trimText)
  @IsString()
  @MaxLength(50)
  province?: string;
}
