import { ApiProperty } from "@nestjs/swagger";
import { ArrayMinSize, IsArray, IsMongoId } from "class-validator";

export class ReorderCategoriesDto {
  @ApiProperty({
    description: "Ordered list of category MongoDB ObjectIds from top (1) to bottom",
    type: [String],
  })
  @IsArray()
  @ArrayMinSize(1)
  @IsMongoId({ each: true })
  orderedIds!: string[];
}
