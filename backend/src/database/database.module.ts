import dns from "node:dns";
import { Logger, Module, OnModuleInit } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { InjectConnection, MongooseModule } from "@nestjs/mongoose";
import { ConnectionStates, type Connection } from "mongoose";

function ensureSrvDnsServers(uri: string, logger: Logger): void {
  if (!uri.startsWith("mongodb+srv://")) {
    return;
  }

  const currentServers = dns.getServers();
  const onlyLoopback =
    currentServers.length === 0 ||
    currentServers.every((server) => server === "127.0.0.1" || server === "::1");

  if (onlyLoopback) {
    dns.setServers(["8.8.8.8", "1.1.1.1"]);
    logger.warn(
      `Node DNS servers resolved to loopback (${currentServers.join(", ") || "none"}); switched to 8.8.8.8 / 1.1.1.1 for mongodb+srv resolution.`
    );
  }
}

@Module({
  imports: [
    MongooseModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => {
        const logger = new Logger("DatabaseModule");
        const uri = configService.get<string>("MONGODB_URI");

        if (!uri) {
          throw new Error("MONGODB_URI is missing. Add it to the root .env file.");
        }

        ensureSrvDnsServers(uri, logger);

        return {
          uri,
          serverSelectionTimeoutMS: 5000,
          retryAttempts: 3,
          retryDelay: 1500,
          onConnectionCreate: (connection: Connection) => {
            connection.on("connected", () => {
              logger.log(`MongoDB connected (db: ${connection.name})`);
            });
            connection.on("disconnected", () => {
              logger.warn("MongoDB disconnected");
            });
            connection.on("error", (err: Error) => {
              logger.error(`MongoDB connection error: ${err.message}`);
            });
            return connection;
          },
        };
      },
    }),
  ],
})
export class DatabaseModule implements OnModuleInit {
  private readonly logger = new Logger(DatabaseModule.name);

  constructor(@InjectConnection() private readonly connection: Connection) {}

  async onModuleInit() {
    if (this.connection.readyState === ConnectionStates.connected && this.connection.db) {
      await this.connection.db.admin().command({ ping: 1 });
      this.logger.log(`MongoDB ready and ping succeeded (db: ${this.connection.name})`);
    }
  }
}
