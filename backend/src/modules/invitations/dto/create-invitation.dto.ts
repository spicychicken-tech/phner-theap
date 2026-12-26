import { ApiProperty, OmitType } from "@nestjs/swagger";
import { IsNotEmpty, IsString } from "class-validator";
import { UpdateInvitationDto } from "./update-invitation.dto";

export class CreateInvitationDto extends OmitType(UpdateInvitationDto, ["revision"] as const) {
  @ApiProperty({ example: "tpl-rose-confetti" })
  @IsString()
  @IsNotEmpty()
  templateId!: string;
}
