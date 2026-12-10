import { Transform } from "class-transformer";
import { IsIn, IsOptional, IsString, MaxLength } from "class-validator";
import { ApiPropertyOptional } from "@nestjs/swagger";
import { PaginationQueryDto } from "../../../common/dto/pagination-query.dto";

export type CategoryStatusFilter = "all" | "active" | "hidden";

export class QueryCategoriesDto extends PaginationQueryDto {
  @ApiPropertyOptional({
    description: "Search categories by English name, Khmer name, or slug",
    example: "wedding",
  })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  @Transform(({ value }: { value: unknown }) => (typeof value === "string" ? value.trim() : value))
  search?: string;

  @ApiPropertyOptional({
    description: "Filter categories by visibility status",
    enum: ["all", "active", "hidden"],
    default: "all",
  })
  @IsOptional()
  @IsIn(["all", "active", "hidden"])
  status: CategoryStatusFilter = "all";
}
