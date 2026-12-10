import { IsIn, IsOptional } from "class-validator";
import { QueryFontDto } from "./query-font.dto";

export const FONT_SORTS = ["alpha", "popularity", "date", "style", "trending"] as const;
export type FontSort = (typeof FONT_SORTS)[number];

export class BrowseFontsDto extends QueryFontDto {
  @IsOptional()
  @IsIn(FONT_SORTS)
  sort: FontSort = "alpha";
}
