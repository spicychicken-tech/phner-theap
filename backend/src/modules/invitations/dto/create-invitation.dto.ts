import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty, IsString } from "class-validator";
import { UpdateInvitationDto } from "./update-invitation.dto";

export class CreateInvitationDto extends UpdateInvitationDto {
  @ApiProperty({ example: "tpl-rose-confetti" })
  @IsString()
  @IsNotEmpty()
  templateId!: string;
}
