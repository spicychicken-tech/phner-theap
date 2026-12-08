import { Type } from "class-transformer";
import { IsOptional, IsString, IsInt, IsIn, Min, Max, MaxLength } from "class-validator";

export class QueryFontDto {
  @IsOptional()
  @IsString()
  @MaxLength(150)
  search?: string;

  @IsOptional()
  @IsString()
  category?: string;

  @IsOptional()
  @IsString()
  subset?: string;

  @IsOptional()
  @IsIn(["active", "hidden", "all"])
  status?: "active" | "hidden" | "all";

  @Type(() => Number)
  @IsInt()
  @Min(1)
  page: number = 1;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit: number = 20;
}
