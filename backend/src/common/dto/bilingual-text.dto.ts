import { ApiProperty } from "@nestjs/swagger";
import { Transform } from "class-transformer";
import { IsNotEmpty, IsString, Matches, MaxLength } from "class-validator";

export const KHMER_SCRIPT_REGEX = /[\u1780-\u17FF\u19E0-\u19FF]/;
export const NO_KHMER_SCRIPT_REGEX = /^[^\u1780-\u17FF\u19E0-\u19FF]+$/;
export const HAS_ENGLISH_LETTER_REGEX = /[A-Za-z]/;
export const NO_ENGLISH_LETTER_REGEX = /^[^A-Za-z]+$/;
export const HAS_KHMER_CHAR_REGEX = /[\u1780-\u17FF]/;

export class BilingualTextDto {
  @ApiProperty({
    description: "English text (must contain English letters and no Khmer characters)",
    example: "Wedding",
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  @Transform(({ value }: { value: unknown }) => (typeof value === "string" ? value.trim() : value))
  @Matches(NO_KHMER_SCRIPT_REGEX, {
    message: "en must be English text and cannot contain Khmer characters",
  })
  @Matches(HAS_ENGLISH_LETTER_REGEX, {
    message: "en must contain English letters",
  })
  en!: string;

  @ApiProperty({
    description: "Khmer text (must contain Khmer characters and no English letters)",
    example: "ពិធីមង្គលការ",
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  @Transform(({ value }: { value: unknown }) => (typeof value === "string" ? value.trim() : value))
  @Matches(NO_ENGLISH_LETTER_REGEX, {
    message: "km must be Khmer text and cannot contain English letters",
  })
  @Matches(HAS_KHMER_CHAR_REGEX, {
    message: "km must contain Khmer characters",
  })
  km!: string;
}
