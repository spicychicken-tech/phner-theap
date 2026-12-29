import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { Transform, Type } from "class-transformer";
import {
  IsBoolean,
  IsInt,
  IsNotEmpty,
  IsObject,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  Min,
  ValidateIf,
  ValidateNested,
} from "class-validator";
import {
  BilingualTextDto,
  HAS_ENGLISH_LETTER_REGEX,
  HAS_KHMER_CHAR_REGEX,
  NO_ENGLISH_LETTER_REGEX,
  NO_KHMER_SCRIPT_REGEX,
} from "../../../common/dto/bilingual-text.dto";

export class BilingualDescriptionDto {
  @ApiPropertyOptional({
    description: "Optional English summary (no Khmer characters)",
    maxLength: 300,
    example: "Traditional Khmer and modern wedding ceremony invitations.",
  })
  @IsOptional()
  @IsString()
  @MaxLength(300)
  @Transform(({ value }: { value: unknown }) => (typeof value === "string" ? value.trim() : value))
  @ValidateIf((obj: BilingualDescriptionDto) => Boolean(obj.en && obj.en.length > 0))
  @Matches(NO_KHMER_SCRIPT_REGEX, {
    message: "description.en must be English text and cannot contain Khmer characters",
  })
  @Matches(HAS_ENGLISH_LETTER_REGEX, {
    message: "description.en must contain English letters",
  })
  en?: string;

  @ApiPropertyOptional({
    description: "Optional Khmer summary (no English letters)",
    maxLength: 300,
    example: "ធៀបអញ្ជើញសម្រាប់ពិធីមង្គលការបែបប្រពៃណីខ្មែរ និងសម័យទំនើប។",
  })
  @IsOptional()
  @IsString()
  @MaxLength(300)
  @Transform(({ value }: { value: unknown }) => (typeof value === "string" ? value.trim() : value))
  @ValidateIf((obj: BilingualDescriptionDto) => Boolean(obj.km && obj.km.length > 0))
  @Matches(NO_ENGLISH_LETTER_REGEX, {
    message: "description.km must be Khmer text and cannot contain English letters",
  })
  @Matches(HAS_KHMER_CHAR_REGEX, {
    message: "description.km must contain Khmer characters",
  })
  km?: string;
}

export class CreateCategoryDto {
  @ApiPropertyOptional({
    description: "URL-safe lowercase kebab-case slug (auto-generated from name.en if omitted)",
    example: "wedding",
  })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(80)
  @Matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, {
    message: "slug must contain only lowercase letters, numbers, and hyphens",
  })
  @Transform(({ value }: { value: unknown }) =>
    typeof value === "string" ? value.trim().toLowerCase() : value
  )
  slug?: string;

  @ApiProperty({
    description: "Bilingual category display name",
    type: BilingualTextDto,
  })
  @IsObject()
  @ValidateNested()
  @Type(() => BilingualTextDto)
  name!: BilingualTextDto;

  @ApiPropertyOptional({
    description: "Optional bilingual category description",
    type: BilingualDescriptionDto,
  })
  @IsOptional()
  @ValidateNested()
  @Type(() => BilingualDescriptionDto)
  description?: BilingualDescriptionDto;

  @ApiPropertyOptional({
    description: "Lucide icon token name",
    example: "heart",
    default: "sparkles",
  })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  @Transform(({ value }: { value: unknown }) => (typeof value === "string" ? value.trim() : value))
  icon?: string;

  @ApiPropertyOptional({
    description: "Display sort order (defaults to end of list)",
    example: 1,
    minimum: 0,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  sortOrder?: number;

  @ApiPropertyOptional({
    description: "Whether the category is visible to hosts and guests",
    default: true,
  })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
