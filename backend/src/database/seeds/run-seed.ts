import { getModelToken } from "@nestjs/mongoose";
import type { Model } from "mongoose";
import { Category } from "../schemas/category.schema";
import { CatalogTemplate } from "../../modules/templates/template.schema";
import { starterTemplates } from "./templates.seed";
import { Logger } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import { AppModule } from "../../app.module";
import { CategoriesService } from "../../modules/categories/categories.service";

async function runSeed() {
  const logger = new Logger("DatabaseSeed");
  const app = await NestFactory.createApplicationContext(AppModule);

  try {
    const categoriesService = app.get(CategoriesService);
    const result = await categoriesService.seedDefaults();
    const categories = app.get<Model<Category>>(getModelToken(Category.name));
    const templates = app.get<Model<CatalogTemplate>>(getModelToken(CatalogTemplate.name));
    for (const { category, ...template } of starterTemplates) {
      const entry = await categories.findOne({ slug: category });
      if (entry)
        await templates.updateOne(
          { id: template.id },
          {
            $setOnInsert: {
              ...template,
              categoryId: entry._id.toString(),
              priceCents: 0,
              status: "active",
              revision: 0,
            },
          },
          { upsert: true, timestamps: false }
        );
    }
    logger.log("Starter template seed complete.");
    logger.log(
      `Categories seed complete: ${result.insertedCount} newly inserted, ${result.totalCount} total in "categories" collection.`
    );
  } finally {
    await app.close();
  }
}

runSeed().catch((error: unknown) => {
  const message = error instanceof Error ? (error.stack ?? error.message) : String(error);
  console.error("Database seed failed:", message);
  process.exit(1);
});
