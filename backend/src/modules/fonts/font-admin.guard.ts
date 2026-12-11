import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { Reflector } from "@nestjs/core";
import { createHmac, timingSafeEqual } from "node:crypto";
import { ROLES_KEY, UserRole } from "../../common/decorators/roles.decorator";

@Injectable()
export class FontAdminGuard implements CanActivate {
  constructor(
    private readonly config: ConfigService,
    private readonly reflector: Reflector
  ) {}

  canActivate(context: ExecutionContext): boolean {
    const roles = this.reflector.getAllAndOverride<UserRole[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (!roles?.length) return true;

    const request = context.switchToHttp().getRequest<{ headers: { authorization?: string } }>();
    const token = request.headers.authorization?.match(/^Bearer ([A-Za-z0-9_.-]+)$/i)?.[1];
    const secret = this.config.get<string>("JWT_SECRET");
    const claims =
      token && secret && Buffer.byteLength(secret) >= 32 ? verifyToken(token, secret) : undefined;

    if (!claims) throw new UnauthorizedException("A valid admin API token is required");
    if (!roles.some((role) => role === claims.role))
      throw new ForbiddenException("Admin access is required");
    return true;
  }
}

function verifyToken(token: string, secret: string): { role: unknown } | undefined {
  const parts = token.split(".");
  if (parts.length !== 3 || parts.some((part) => !part)) return;
  const [header, payload, signature] = parts;
  const expected = createHmac("sha256", secret)
    .update(header + "." + payload)
    .digest();
  const provided = Buffer.from(signature, "base64url");
  if (provided.length !== expected.length || !timingSafeEqual(expected, provided)) return;

  try {
    const metadata = JSON.parse(Buffer.from(header, "base64url").toString("utf8")) as {
      alg?: unknown;
      crit?: unknown;
    };
    const claims = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as {
      iss?: unknown;
      aud?: unknown;
      exp?: unknown;
      nbf?: unknown;
      sub?: unknown;
      role?: unknown;
    };
    const now = Math.floor(Date.now() / 1000);
    if (
      metadata?.alg !== "HS256" ||
      metadata.crit !== undefined ||
      claims?.iss !== "phner-theap" ||
      claims.aud !== "phner-theap-admin" ||
      typeof claims.sub !== "string" ||
      !claims.sub ||
      typeof claims.exp !== "number" ||
      !Number.isSafeInteger(claims.exp) ||
      claims.exp <= now ||
      (claims.nbf !== undefined &&
        (typeof claims.nbf !== "number" || !Number.isSafeInteger(claims.nbf) || claims.nbf > now))
    ) {
      return;
    }
    return { role: claims.role };
  } catch {
    return;
  }
}
