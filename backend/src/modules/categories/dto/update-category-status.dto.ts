import { ApiProperty } from "@nestjs/swagger";
import { IsBoolean } from "class-validator";

export class UpdateCategoryStatusDto {
  @ApiProperty({
    description: "Set true to show category or false to hide without deleting history",
    example: true,
  })
  @IsBoolean()
  isActive!: boolean;
}
