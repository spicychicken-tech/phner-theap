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
