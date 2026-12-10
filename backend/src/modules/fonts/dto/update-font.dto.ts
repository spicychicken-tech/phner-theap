import { ValidateIf, IsString, IsNotEmpty, IsInt, Min, MaxLength } from "class-validator";
import { Transform } from "class-transformer";
import { FontSelectionDto } from "./font-selection.dto";

export class UpdateFontDto extends FontSelectionDto {
  @ValidateIf((_, value: unknown) => value !== undefined)
  @Transform(({ value }: { value: unknown }) => (typeof value === "string" ? value.trim() : value))
  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  displayName?: string;

  @ValidateIf((_, value: unknown) => value !== undefined)
  @IsInt()
  @Min(0)
  sortOrder?: number;
}
