import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { Transform, Type, type TransformFnParams } from "class-transformer";
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsEmail,
  IsInt,
  IsMongoId,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
  ValidateIf,
  ValidateNested,
} from "class-validator";
const PHONE_REGEX = /^[+\d\s().-]{6,20}$/;

export function trimGuestText({ value }: TransformFnParams): unknown {
  return typeof value === "string" ? value.trim() : value;
}

function trimOptionalText({ value }: { value: unknown }) {
  if (typeof value !== "string") return value;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

function normalizeClearedText({ value }: { value: unknown }) {
  if (value === null) return null;
  if (typeof value !== "string") return value;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

function normalizeOptionalGroupId({ value }: { value: unknown }) {
  if (value === null || value === "") return null;
  return typeof value === "string" ? value.trim() : value;
}

/** Payload for adding a single guest manually to an invitation. */
export class CreateGuestDto {
  @ApiProperty({ maxLength: 100 })
  @Transform(trimGuestText)
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  fullName!: string;

  @ApiPropertyOptional({ maxLength: 150 })
  @Transform(trimOptionalText)
  @ValidateIf((_, value) => value !== undefined)
  @IsEmail()
  @MaxLength(150)
  email?: string;

  @ApiPropertyOptional({ maxLength: 20 })
  @Transform(trimOptionalText)
  @ValidateIf((_, value) => value !== undefined)
  @IsString()
  @Matches(PHONE_REGEX)
  @MaxLength(20)
  phone?: string;

  @ApiPropertyOptional({ nullable: true })
  @Transform(normalizeOptionalGroupId)
  @ValidateIf((_, value) => value !== undefined && value !== null)
  @IsMongoId()
  groupId?: string | null;

  @ApiPropertyOptional({ minimum: 0, maximum: 10, default: 0 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(10)
  plusOnes?: number;
}

/** Payload for updating guest details, assigned group, or plus-one count. */
export class UpdateGuestDto {
  @ApiPropertyOptional({ maxLength: 100 })
  @IsOptional()
  @Transform(trimGuestText)
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  fullName?: string;

  @ApiPropertyOptional({ maxLength: 150, nullable: true })
  @Transform(normalizeClearedText)
  @ValidateIf((_, value) => value !== undefined && value !== null)
  @IsEmail()
  @MaxLength(150)
  email?: string | null;

  @ApiPropertyOptional({ maxLength: 20, nullable: true })
  @Transform(normalizeClearedText)
  @ValidateIf((_, value) => value !== undefined && value !== null)
  @IsString()
  @Matches(PHONE_REGEX)
  @MaxLength(20)
  phone?: string | null;

  @ApiPropertyOptional({ nullable: true })
  @Transform(normalizeOptionalGroupId)
  @ValidateIf((_, value) => value !== undefined && value !== null)
  @IsMongoId()
  groupId?: string | null;

  @ApiPropertyOptional({ minimum: 0, maximum: 10 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(10)
  plusOnes?: number;
}

/** Single row inside a batch guest import payload. */
export class ImportGuestRowDto extends CreateGuestDto {
  @ApiPropertyOptional({ maxLength: 100 })
  @Transform(trimOptionalText)
  @ValidateIf((_, value) => value !== undefined)
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  groupName?: string;
}

/** Payload for importing multiple validated guest rows into an invitation. */
export class ImportGuestsDto {
  @ApiProperty({ type: [ImportGuestRowDto] })
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(500)
  @ValidateNested({ each: true })
  @Type(() => ImportGuestRowDto)
  guests!: ImportGuestRowDto[];

  @ApiPropertyOptional({ nullable: true })
  @Transform(normalizeOptionalGroupId)
  @ValidateIf((_, value) => value !== undefined && value !== null)
  @IsMongoId()
  defaultGroupId?: string | null;
}

/** Query filters for listing guests of an invitation. */
export class QueryGuestsDto {
  @ApiPropertyOptional({ description: "Group ObjectId or 'ungrouped'" })
  @IsOptional()
  @IsString()
  groupId?: string;

  @ApiPropertyOptional({ maxLength: 100 })
  @IsOptional()
  @Transform(trimOptionalText)
  @IsString()
  @MaxLength(100)
  search?: string;
}
