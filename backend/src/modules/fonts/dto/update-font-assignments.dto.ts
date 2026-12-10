import { Type } from "class-transformer";
import {
  ArrayMaxSize,
  ArrayUnique,
  IsArray,
  IsIn,
  IsMongoId,
  IsObject,
  ValidateNested,
} from "class-validator";
import { FONT_ROLES } from "../schemas/font-assignment.schema";
import type { FontRole } from "../schemas/font-assignment.schema";

export class FontAssignmentDto {
  @IsIn(FONT_ROLES)
  role: FontRole;

  @IsMongoId()
  fontId: string;
}

export class UpdateFontAssignmentsDto {
  @IsArray()
  @ArrayMaxSize(FONT_ROLES.length)
  @ArrayUnique((assignment: FontAssignmentDto | null) => assignment?.role)
  @IsObject({ each: true })
  @ValidateNested({ each: true })
  @Type(() => FontAssignmentDto)
  assignments: FontAssignmentDto[];
}
