import { ApiProperty } from "@nestjs/swagger";
import { Transform, Type } from "class-transformer";
import { IsNotEmpty, IsObject, IsString, MaxLength, ValidateNested } from "class-validator";
import { InvitationEventDto, trimText } from "./invitation-event.dto";

/** Validated fields for updating a host invitation draft or published invitation. */
export class UpdateInvitationDto {
  @ApiProperty({ maxLength: 150 })
  @Transform(trimText)
  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  title!: string;

  @ApiProperty({ type: InvitationEventDto })
  @IsObject()
  @ValidateNested()
  @Type(() => InvitationEventDto)
  event!: InvitationEventDto;
}
