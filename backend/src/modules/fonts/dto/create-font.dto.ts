import { IsString, IsNotEmpty, MaxLength } from "class-validator";
import { Transform } from "class-transformer";

export class CreateFontDto {
  @Transform(({ value }) => (typeof value === "string" ? value.trim() : value))
  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  family: string;
}
