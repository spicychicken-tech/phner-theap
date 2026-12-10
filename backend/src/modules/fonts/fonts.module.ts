import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { MongooseModule } from "@nestjs/mongoose";

import { FontsController } from "./fonts.controller";
import { FontsService } from "./fonts.service";
import { GoogleFontsService } from "./google-fonts.service";
import { FontAdminGuard } from "./font-admin.guard";
import { FontCacheService } from "./font-cache.service";
import { TypographyService } from "./typography.service";
import { FontAssignment, FontAssignmentSchema } from "./schemas/font-assignment.schema";
import { FontSettings, FontSettingsSchema } from "./schemas/font-settings.schema";
import { Font, FontSchema } from "./schemas/font.schema";

@Module({
  imports: [
    ConfigModule,
    MongooseModule.forFeature([
      {
        name: Font.name,
        schema: FontSchema,
      },
      { name: FontAssignment.name, schema: FontAssignmentSchema },
      { name: FontSettings.name, schema: FontSettingsSchema },
    ]),
  ],
  controllers: [FontsController],
  providers: [
    FontsService,
    GoogleFontsService,
    FontCacheService,
    TypographyService,
    FontAdminGuard,
  ],
  exports: [FontsService],
})
export class FontsModule {}
