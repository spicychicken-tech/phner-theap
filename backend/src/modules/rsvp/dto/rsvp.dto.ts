import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { Transform, Type, type TransformFnParams } from "class-transformer";
import {
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  ValidateIf,
} from "class-validator";
import {
  MEAL_CHOICES,
  RSVP_STATUSES,
  type MealChoice,
  type RsvpStatus,
} from "../rsvp-response.schema";

function trimOptionalText({ value }: TransformFnParams): unknown {
  if (typeof value !== "string") return value;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

/** Public payload submitted by a guest replying to a published invitation. */
export class SubmitRsvpDto {
  @ApiPropertyOptional({ maxLength: 64 })
  @Transform(trimOptionalText)
  @ValidateIf((_, value) => value !== undefined)
  @IsString()
  @MaxLength(64)
  token?: string;

  @ApiPropertyOptional({ maxLength: 100 })
  @Transform(trimOptionalText)
  @ValidateIf((_, value) => value !== undefined)
  @IsString()
  @MaxLength(100)
  guestName?: string;

  @ApiProperty({ enum: RSVP_STATUSES })
  @IsIn(RSVP_STATUSES)
  status!: RsvpStatus;

  @ApiProperty({ minimum: 0, maximum: 11 })
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(11)
  attendeeCount!: number;

  @ApiPropertyOptional({ enum: MEAL_CHOICES, default: "standard" })
  @IsOptional()
  @IsIn(MEAL_CHOICES)
  mealChoice?: MealChoice;

  @ApiPropertyOptional({ maxLength: 255 })
  @Transform(trimOptionalText)
  @ValidateIf((_, value) => value !== undefined)
  @IsString()
  @MaxLength(255)
  mealNotes?: string;

  @ApiPropertyOptional({ maxLength: 255 })
  @Transform(trimOptionalText)
  @ValidateIf((_, value) => value !== undefined)
  @IsString()
  @MaxLength(255)
  note?: string;
}

/** Optional query string for loading a guest's invitation state and recording link opens. */
export class QueryGuestRsvpDto {
  @ApiPropertyOptional({ maxLength: 64 })
  @Transform(trimOptionalText)
  @ValidateIf((_, value) => value !== undefined)
  @IsString()
  @MaxLength(64)
  token?: string;
}
