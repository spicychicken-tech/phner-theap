import { Controller, Get } from "@nestjs/common";
import { InjectConnection } from "@nestjs/mongoose";
import { ApiOperation, ApiTags } from "@nestjs/swagger";
import { ConnectionStates, Connection } from "mongoose";

@ApiTags("Health")
@Controller("health")
export class HealthController {
  constructor(@InjectConnection() private readonly connection: Connection) {}

  @Get()
  @ApiOperation({ summary: "Check API server and MongoDB connection health" })
  async check() {
    const isConnected = this.connection.readyState === ConnectionStates.connected;
    let pingOk = false;

    if (isConnected && this.connection.db) {
      try {
        await this.connection.db.admin().command({ ping: 1 });
        pingOk = true;
      } catch {
        pingOk = false;
      }
    }

    return {
      status: pingOk ? "ok" : "degraded",
      service: "phner-theap-api",
      database: {
        status: pingOk ? "connected" : "disconnected",
        name: this.connection.name || undefined,
      },
      timestamp: new Date().toISOString(),
    };
  }
}
