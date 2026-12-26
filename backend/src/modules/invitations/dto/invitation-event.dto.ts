import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { Transform, Type } from "class-transformer";
import {
  ArrayMaxSize,
  ArrayUnique,
  IsArray,
  IsObject,
  IsTimeZone,
  IsUUID,
  ValidateNested,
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

class EventDetailsDto {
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

  @ApiPropertyOptional({ maxLength: 2048 })
  @ValidateIf((_, value) => value !== undefined)
  @Transform(trimText)
  @IsString()
  @MaxLength(2048)
  @Matches(
    /^https:\/\/(?:(?:www\.)?google\.com\/maps(?:[/?][^\s\\]*)?|maps\.google\.com\/\?[^\s\\]+|maps\.app\.goo\.gl\/[a-zA-Z0-9_-]+(?:\?[^\s\\]*)?|goo\.gl\/maps\/[a-zA-Z0-9_-]+(?:\?[^\s\\]*)?)$/
  )
  mapUrl?: string;
}

export class ActivityDto extends EventDetailsDto {
  @ApiProperty({ format: "uuid" })
  @IsUUID("4")
  id!: string;
}

export class InvitationEventDto extends EventDetailsDto {
  @ApiPropertyOptional({ example: "Asia/Phnom_Penh" })
  @ValidateIf(
    (event: InvitationEventDto, value) => value !== undefined || !!event.activities?.length
  )
  @IsString()
  @MaxLength(80)
  @IsTimeZone()
  timeZone?: string;

  @ApiPropertyOptional({ type: [ActivityDto], maxItems: 50 })
  @ValidateIf((_, value) => value !== undefined)
  @IsArray()
  @ArrayMaxSize(50)
  @ArrayUnique((activity: ActivityDto) => activity?.id)
  @IsObject({ each: true })
  @ValidateNested({ each: true })
  @Type(() => ActivityDto)
  activities?: ActivityDto[];
}
