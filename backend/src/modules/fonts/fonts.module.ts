import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { MongooseModule } from "@nestjs/mongoose";

import { FontsController } from "./fonts.controller";
import { FontsService } from "./fonts.service";
import { GoogleFontsService } from "./google-fonts.service";
import { Font, FontSchema } from "./schemas/font.schema";

@Module({
  imports: [
    ConfigModule,
    MongooseModule.forFeature([
      {
        name: Font.name,
        schema: FontSchema,
      },
    ]),
  ],
  controllers: [FontsController],
  providers: [FontsService, GoogleFontsService],
  exports: [FontsService],
})
export class FontsModule {}
