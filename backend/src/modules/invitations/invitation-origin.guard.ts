import { ExecutionContext, Injectable } from "@nestjs/common";
import type { Request } from "express";
import { OrderOriginGuard } from "../orders/order-origin.guard";

@Injectable()
export class InvitationOriginGuard extends OrderOriginGuard {
  canActivate(context: ExecutionContext) {
    const request = context.switchToHttp().getRequest<Request>();
    // Swagger uses the API's own origin. The web app uses the configured CORS origins.
    if (
      request.headers["sec-fetch-site"] === "same-origin" &&
      request.headers.origin === request.protocol + "://" + request.get("host")
    ) {
      return true;
    }
    return super.canActivate(context);
  }
}
