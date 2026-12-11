import { IsOptional, IsString, IsNotEmpty, IsInt, Min, MaxLength } from "class-validator";
import { Transform } from "class-transformer";

export class UpdateFontDto {
  @IsOptional()
  @Transform(({ value }) => (typeof value === "string" ? value.trim() : value))
  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  displayName?: string;

  @IsOptional()
  @IsInt()
  @Min(0)
  sortOrder?: number;
}
