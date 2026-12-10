import { IsString, IsNotEmpty, MaxLength } from "class-validator";
import { Transform } from "class-transformer";
import { FontSelectionDto } from "./font-selection.dto";

export class CreateFontDto extends FontSelectionDto {
  @Transform(({ value }: { value: unknown }) => (typeof value === "string" ? value.trim() : value))
  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  family: string;
}
