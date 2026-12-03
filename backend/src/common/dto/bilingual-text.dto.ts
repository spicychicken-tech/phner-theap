import { IsNotEmpty, IsString } from "class-validator";

export class BilingualTextDto {
  @IsString()
  @IsNotEmpty()
  en!: string;

  @IsString()
  @IsNotEmpty()
  km!: string;
}
