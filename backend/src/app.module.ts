import { join } from "path";
import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { ThrottlerModule } from "@nestjs/throttler";
import { validateEnv } from "./config/env.validation";
import { DatabaseModule } from "./database/database.module";
import { AuthModule } from "./modules/auth/auth.module";
import { CategoriesModule } from "./modules/categories/categories.module";
import { OrdersModule } from "./modules/orders/orders.module";
import { HealthModule } from "./modules/health/health.module";
import { InvitationsModule } from "./modules/invitations/invitations.module";
import { FontsModule } from "./modules/fonts/fonts.module";
import { GuestsModule } from "./modules/guests/guests.module";
import { RsvpModule } from "./modules/rsvp/rsvp.module";
import { UsersModule } from "./modules/users/users.module";
import googleFontsConfig from "./config/google-fonts.config";

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: [
        join(process.cwd(), ".env.local"),
        join(process.cwd(), ".env"),
        join(process.cwd(), "..", ".env.local"),
        join(process.cwd(), "..", ".env"),
      ],
      load: [googleFontsConfig],
      validate: validateEnv,
    }),
    ThrottlerModule.forRoot([
      {
        ttl: 60_000,
        limit: 120,
      },
    ]),
    DatabaseModule,
    AuthModule,
    HealthModule,
    InvitationsModule,
    GuestsModule,
    RsvpModule,
    FontsModule,
    CategoriesModule,
    OrdersModule,
    UsersModule,
  ],
})
export class AppModule {}
