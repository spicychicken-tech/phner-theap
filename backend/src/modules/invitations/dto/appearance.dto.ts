import { paletteIds, titleFonts } from "../appearance-options";
import {
  IsArray,
  ArrayContains,
  ArrayMaxSize,
  ArrayUnique,
  ValidateIf,
  IsBoolean,
  IsIn,
  IsString,
  MaxLength,
} from "class-validator";
import { Transform } from "class-transformer";
import { trimText } from "./invitation-event.dto";

const sections = ["greeting", "details", "programme", "share"] as const;

export class AppearanceDto {
  @ValidateIf((_, value) => value !== undefined)
  @IsArray()
  @ArrayMaxSize(sections.length)
  @ArrayUnique()
  @ArrayContains(["details"])
  @IsIn(sections, { each: true })
  sections?: (typeof sections)[number][];

  @IsString()
  @Transform(trimText)
  @MaxLength(100)
  hosts!: string;

  @IsString()
  @Transform(trimText)
  @MaxLength(180)
  message!: string;

  @IsIn(paletteIds)
  palette!: number;

  @ValidateIf((_, value) => value !== undefined)
  @IsIn(titleFonts)
  font?: string;

  @IsIn(["top", "center", "bottom"])
  placement!: string;

  @IsIn(["small", "regular", "large"])
  size!: string;

  @IsBoolean()
  motion!: boolean;

  @IsBoolean()
  artwork!: boolean;
}
