import { ApiProperty } from "@nestjs/swagger";
import { Transform } from "class-transformer";
import { IsNotEmpty, IsString, MaxLength } from "class-validator";
import { trimGuestText } from "./guest.dto";

/** Payload for creating or renaming a guest group on a host invitation. */
export class GuestGroupDto {
  @ApiProperty({ maxLength: 100, example: "Bride Family" })
  @Transform(trimGuestText)
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name!: string;
}
