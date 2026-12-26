import { ApiProperty } from "@nestjs/swagger";
import { Transform, Type } from "class-transformer";
import {
  IsInt,
  Min,
  Max,
  IsNotEmpty,
  IsObject,
  IsOptional,
  IsString,
  MaxLength,
  ValidateNested,
  ValidateIf,
} from "class-validator";
import { AppearanceDto } from "./appearance.dto";
import { InvitationEventDto, trimText } from "./invitation-event.dto";

export class InvitationRevisionDto {
  @ApiProperty({ minimum: 0 })
  @IsInt()
  @Min(0)
  @Max(Number.MAX_SAFE_INTEGER - 1)
  revision!: number;
}

/** Validated fields for updating a host invitation draft or published invitation. */
export class UpdateInvitationDto {
  @ApiProperty({ minimum: 0, required: false })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(Number.MAX_SAFE_INTEGER - 1)
  revision?: number;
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

  @ValidateIf((_, value) => value !== undefined)
  @IsObject()
  @ValidateNested()
  @Type(() => AppearanceDto)
  appearance?: AppearanceDto;
}
