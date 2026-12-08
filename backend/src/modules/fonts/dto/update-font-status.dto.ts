import { IsBoolean } from "class-validator";

export class UpdateFontStatusDto {
  @IsBoolean()
  isActive: boolean;
}
