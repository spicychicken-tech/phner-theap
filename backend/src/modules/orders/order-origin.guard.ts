import { CanActivate, ExecutionContext, Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import type { Request } from "express";

@Injectable()
export class OrderOriginGuard implements CanActivate {
  constructor(private readonly config: ConfigService) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<Request>();
    if (["GET", "HEAD", "OPTIONS"].includes(request.method)) return true;
    // Only an explicit bearer token avoids ambient browser cookie authentication.
    if (/^Bearer \S+$/.test(request.headers.authorization ?? "")) return true;
    const origin = request.headers.origin;
    if (!origin || origin === "null") return false;
    const trusted = this.config.get<string>(
      "CORS_ORIGINS",
      "http://localhost:3000,http://localhost:3001"
    );
    return trusted.split(",").some((value) => value.trim() === origin);
  }
}
