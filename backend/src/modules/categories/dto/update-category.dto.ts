import { ApiPropertyOptional } from "@nestjs/swagger";
import { Transform, Type } from "class-transformer";
import {
  IsBoolean,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  Min,
  ValidateNested,
} from "class-validator";
import { BilingualTextDto } from "../../../common/dto/bilingual-text.dto";
import { BilingualDescriptionDto } from "./create-category.dto";

export class UpdateCategoryDto {
  @ApiPropertyOptional({
    description: "URL-safe lowercase kebab-case slug",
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

  @ApiPropertyOptional({
    description: "Bilingual category display name",
    type: BilingualTextDto,
  })
  @IsOptional()
  @ValidateNested()
  @Type(() => BilingualTextDto)
  name?: BilingualTextDto;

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
  })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  @Transform(({ value }: { value: unknown }) => (typeof value === "string" ? value.trim() : value))
  icon?: string;

  @ApiPropertyOptional({
    description: "Display sort order",
    minimum: 0,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  sortOrder?: number;

  @ApiPropertyOptional({
    description: "Whether the category is visible to hosts and guests",
  })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
