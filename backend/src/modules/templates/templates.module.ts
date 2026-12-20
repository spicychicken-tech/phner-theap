import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";
import { Category, CategorySchema } from "../../database/schemas/category.schema";
import { CatalogTemplate, CatalogTemplateSchema } from "./template.schema";
import { AdminTemplatesController, TemplatesController } from "./templates.controller";
import { TemplatesService } from "./templates.service";

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: CatalogTemplate.name, schema: CatalogTemplateSchema },
      { name: Category.name, schema: CategorySchema },
    ]),
  ],
  controllers: [AdminTemplatesController, TemplatesController],
  providers: [TemplatesService],
  exports: [TemplatesService],
})
export class TemplatesModule {}
