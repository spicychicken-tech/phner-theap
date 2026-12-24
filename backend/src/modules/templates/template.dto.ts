import { UpdateInvitationDesignDto } from "../invitations/dto/update-invitation-design.dto";
import { Type } from "class-transformer";
import {
  IsIn,
  IsInt,
  IsMongoId,
  IsObject,
  ValidateIf,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
  ValidateNested,
} from "class-validator";
import { BilingualTextDto } from "../../common/dto/bilingual-text.dto";

export class TemplateDto {
  @ValidateIf((_, value) => value !== undefined)
  @IsObject()
  @ValidateNested()
  @Type(() => UpdateInvitationDesignDto)
  design?: UpdateInvitationDesignDto;

  @IsObject()
  @ValidateNested()
  @Type(() => BilingualTextDto)
  name!: BilingualTextDto;

  @IsMongoId()
  categoryId!: string;

  @IsString()
  @Matches(/\S/)
  @MaxLength(80)
  style!: string;

  @IsString()
  @MaxLength(2048)
  @Matches(
    /^(?:https:\/\/[^\s\\/?#]+\/[^\s\\]+|\/images\/(?:[\w-]+\/)*[\w.-]+\.(?:png|jpe?g|webp|avif|svg))$/i
  )
  previewImage!: string;

  @IsInt()
  @Min(0)
  @Max(99999999)
  priceCents!: number;

  @IsIn(["active", "draft"])
  status!: "active" | "draft";
}

export class EditTemplateDto extends TemplateDto {
  @IsInt()
  @Min(0)
  revision!: number;
}
