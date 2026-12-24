import { ApiProperty } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
  ArrayMaxSize,
  ArrayMinSize,
  ArrayUnique,
  IsObject,
  IsArray,
  IsIn,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
  ValidateNested,
} from "class-validator";

const HEX_COLOR_REGEX = /^#[0-9a-fA-F]{6}$/;

export class DesignColorsDto {
  @ApiProperty({ example: "#FBF7EE" })
  @IsString()
  @Matches(HEX_COLOR_REGEX, { message: "background must be a 6-digit hex color" })
  background!: string;

  @ApiProperty({ example: "#C9A24B" })
  @IsString()
  @Matches(HEX_COLOR_REGEX, { message: "main must be a 6-digit hex color" })
  main!: string;

  @ApiProperty({ example: "#7A5C1E" })
  @IsString()
  @Matches(HEX_COLOR_REGEX, { message: "accent must be a 6-digit hex color" })
  accent!: string;

  @ApiProperty({ example: "#2B2418" })
  @IsString()
  @Matches(HEX_COLOR_REGEX, { message: "text must be a 6-digit hex color" })
  text!: string;

  @ApiProperty({ example: "#E8D9A8" })
  @IsString()
  @Matches(HEX_COLOR_REGEX, { message: "ornament must be a 6-digit hex color" })
  ornament!: string;
}

export class DesignLayerDto {
  @ApiProperty({ example: "layer-title" })
  @IsString()
  @IsNotEmpty()
  @MaxLength(64)
  id!: string;

  @ApiProperty({ example: "Sokha & Dara" })
  @IsString()
  @MaxLength(300)
  text!: string;

  @ApiProperty({ example: 50 })
  @IsNumber()
  @Min(0)
  @Max(100)
  x!: number;

  @ApiProperty({ example: 35 })
  @IsNumber()
  @Min(0)
  @Max(100)
  y!: number;

  @ApiProperty({ example: 80 })
  @IsNumber()
  @Min(15)
  @Max(100)
  width!: number;

  @ApiProperty({ example: "Playfair Display" })
  @IsString()
  @IsNotEmpty()
  @MaxLength(80)
  fontFamily!: string;

  @ApiProperty({ example: 28 })
  @IsNumber()
  @Min(10)
  @Max(96)
  fontSize!: number;

  @ApiProperty({ example: 700, enum: [400, 600, 700] })
  @IsIn([400, 600, 700])
  fontWeight!: 400 | 600 | 700;

  @ApiProperty({ example: "#2B2418" })
  @IsString()
  @Matches(HEX_COLOR_REGEX, { message: "layer color must be a 6-digit hex color" })
  color!: string;

  @ApiProperty({ example: "center", enum: ["left", "center", "right"] })
  @IsIn(["left", "center", "right"])
  align!: "left" | "center" | "right";

  @ApiProperty({ example: 0 })
  @IsNumber()
  @Min(-2)
  @Max(12)
  letterSpacing!: number;

  @ApiProperty({ example: "https://maps.google.com/?q=Phnom+Penh", required: false })
  @IsOptional()
  @IsString()
  @MaxLength(300)
  href?: string;

  @ApiProperty({
    example: "fade",
    enum: ["none", "fade", "slide-up", "zoom", "float", "type-in", "pulse-glow", "shimmer"],
    required: false,
  })
  @IsOptional()
  @IsIn(["none", "fade", "slide-up", "zoom", "float", "type-in", "pulse-glow", "shimmer"])
  animation?:
    "none" | "fade" | "slide-up" | "zoom" | "float" | "type-in" | "pulse-glow" | "shimmer";

  @ApiProperty({ example: 1, minimum: 0.25, maximum: 3, required: false })
  @IsOptional()
  @IsNumber()
  @Min(0.25)
  @Max(3)
  animationSpeed?: number;

  @ApiProperty({ example: 1.5, minimum: 0, maximum: 8, required: false })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(8)
  borderWidth?: number;

  @ApiProperty({ example: "#C9A24B", required: false })
  @IsOptional()
  @IsString()
  @Matches(HEX_COLOR_REGEX, { message: "borderColor must be a 6-digit hex color" })
  borderColor?: string;

  @ApiProperty({ example: 0.85, minimum: 0, maximum: 1, required: false })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(1)
  borderOpacity?: number;

  @ApiProperty({ example: "#FFFFFF", required: false })
  @IsOptional()
  @IsString()
  @Matches(HEX_COLOR_REGEX, { message: "backgroundColor must be a 6-digit hex color" })
  backgroundColor?: string;

  @ApiProperty({ example: 0.15, minimum: 0, maximum: 1, required: false })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(1)
  backgroundOpacity?: number;

  @ApiProperty({ example: 12, minimum: 0, maximum: 24, required: false })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(24)
  borderRadius?: number;
}

export class UpdateInvitationDesignDto {
  @ApiProperty({ example: "ivory-and-gold" })
  @IsString()
  @IsNotEmpty()
  @MaxLength(64)
  paletteId!: string;

  @ApiProperty({ type: DesignColorsDto })
  @IsObject()
  @ValidateNested()
  @Type(() => DesignColorsDto)
  colors!: DesignColorsDto;

  @ApiProperty({ type: [DesignLayerDto] })
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(30)
  @ArrayUnique((layer: DesignLayerDto) => layer?.id)
  @IsObject({ each: true })
  @ValidateNested({ each: true })
  @Type(() => DesignLayerDto)
  layers!: DesignLayerDto[];

  @ApiProperty({
    example: "fade",
    enum: ["none", "fade", "slide-up", "zoom", "envelope", "curtain"],
    required: false,
  })
  @IsOptional()
  @IsIn(["none", "fade", "slide-up", "zoom", "envelope", "curtain"])
  pageAnimation?: "none" | "fade" | "slide-up" | "zoom" | "envelope" | "curtain";

  @ApiProperty({ example: 1, minimum: 0.25, maximum: 3, required: false })
  @IsOptional()
  @IsNumber()
  @Min(0.25)
  @Max(3)
  pageAnimationSpeed?: number;
}

export class ResetDesignDto {
  @ApiProperty({ example: "finalized", enum: ["finalized", "starter"] })
  @IsIn(["finalized", "starter"])
  target!: "finalized" | "starter";
}
