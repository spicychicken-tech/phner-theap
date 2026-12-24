import { ApiProperty } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
  IsBoolean,
  IsIn,
  IsNumber,
  IsOptional,
  IsObject,
  IsString,
  Max,
  MaxLength,
  Min,
  ValidateNested,
} from "class-validator";
import { UpdateInvitationDesignDto } from "./update-invitation-design.dto";

export class PreviewDeviceDto {
  @ApiProperty({ example: "iphone-15-pro", required: false })
  @IsOptional()
  @IsString()
  @MaxLength(64)
  presetId?: string;

  @ApiProperty({ example: 393, minimum: 240, maximum: 2560 })
  @IsNumber()
  @Min(240)
  @Max(2560)
  width!: number;

  @ApiProperty({ example: 852, minimum: 320, maximum: 2560 })
  @IsNumber()
  @Min(320)
  @Max(2560)
  height!: number;

  @ApiProperty({ example: 3, minimum: 1, maximum: 4, required: false })
  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(4)
  deviceScaleFactor?: number;

  @ApiProperty({ example: true, required: false })
  @IsOptional()
  @IsBoolean()
  isMobile?: boolean;

  @ApiProperty({ example: true, required: false })
  @IsOptional()
  @IsBoolean()
  hasTouch?: boolean;

  @ApiProperty({ example: "portrait", enum: ["portrait", "landscape"], required: false })
  @IsOptional()
  @IsIn(["portrait", "landscape"])
  orientation?: "portrait" | "landscape";
}

export class PreviewEventSummaryDto {
  @ApiProperty({ example: "2027-02-14", required: false })
  @IsOptional()
  @IsString()
  @MaxLength(40)
  eventDate?: string;

  @ApiProperty({ example: "17:00", required: false })
  @IsOptional()
  @IsString()
  @MaxLength(20)
  startTime?: string;

  @ApiProperty({ example: "Koh Pich Diamond Hall, Phnom Penh", required: false })
  @IsOptional()
  @IsString()
  @MaxLength(150)
  venueName?: string;
}

export class PreviewAuditDto {
  @ApiProperty({ type: UpdateInvitationDesignDto })
  @IsObject()
  @ValidateNested()
  @Type(() => UpdateInvitationDesignDto)
  design!: UpdateInvitationDesignDto;

  @ApiProperty({ type: PreviewDeviceDto })
  @IsObject()
  @ValidateNested()
  @Type(() => PreviewDeviceDto)
  device!: PreviewDeviceDto;

  @ApiProperty({ example: "Sokha & Dara Wedding Ceremony", required: false })
  @IsOptional()
  @IsString()
  @MaxLength(150)
  title?: string;

  @ApiProperty({ example: "en", enum: ["en", "km"], required: false })
  @IsOptional()
  @IsIn(["en", "km"])
  locale?: "en" | "km";

  @ApiProperty({ type: PreviewEventSummaryDto, required: false })
  @IsOptional()
  @IsObject()
  @ValidateNested()
  @Type(() => PreviewEventSummaryDto)
  event?: PreviewEventSummaryDto;
}
