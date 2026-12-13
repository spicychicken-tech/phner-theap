import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import {
  createHash,
  createHmac,
  randomBytes,
  randomInt,
  scrypt,
  timingSafeEqual,
} from "crypto";
import { promisify } from "util";
import type { UserRole } from "../../database/schemas";

const scryptAsync = promisify(scrypt);
const SCRYPT_KEY_LENGTH = 64;

export const AUTH_COOKIE_NAME = "phner_theap_token";

export interface JwtPayload {
  sub: string;
  email: string;
  role: UserRole;
  iat: number;
  exp: number;
}

@Injectable()
export class TokenService {
  constructor(private readonly configService: ConfigService) {}

  async hashPassword(password: string): Promise<string> {
    const salt = randomBytes(16).toString("hex");
    const derived = (await scryptAsync(
      password,
      salt,
      SCRYPT_KEY_LENGTH
    )) as Buffer;
    return `${salt}:${derived.toString("hex")}`;
  }

  async verifyPassword(password: string, storedHash: string): Promise<boolean> {
    const parts = storedHash.split(":");
    if (parts.length !== 2) {
      return false;
    }
    const [salt, keyHex] = parts;
    const expected = Buffer.from(keyHex, "hex");
    const derived = (await scryptAsync(
      password,
      salt,
      expected.length
    )) as Buffer;
    if (derived.length !== expected.length) {
      return false;
    }
    return timingSafeEqual(derived, expected);
  }

  generateResetCode(): { rawCode: string; codeHash: string } {
    const rawCode = randomInt(100000, 1000000).toString();
    const codeHash = this.hashResetToken(rawCode);
    return { rawCode, codeHash };
  }

  generateResetToken(): { rawToken: string; tokenHash: string } {
    const rawToken = randomBytes(32).toString("hex");
    const tokenHash = this.hashResetToken(rawToken);
    return { rawToken, tokenHash };
  }

  hashResetToken(rawToken: string): string {
    return createHash("sha256").update(rawToken).digest("hex");
  }

  signAccessToken(user: {
    id: string;
    email: string;
    role: UserRole;
  }): { token: string; expiresInSeconds: number } {
    const secret = this.getJwtSecret();
    const expiresInSeconds = this.configService.get<number>(
      "JWT_EXPIRES_IN_SECONDS",
      60 * 60 * 24 * 7
    );
    const now = Math.floor(Date.now() / 1000);

    const header = base64UrlEncode(JSON.stringify({ alg: "HS256", typ: "JWT" }));
    const payload = base64UrlEncode(
      JSON.stringify({
        sub: user.id,
        email: user.email,
        role: user.role,
        iat: now,
        exp: now + expiresInSeconds,
      } satisfies JwtPayload)
    );

    const signature = createHmac("sha256", secret)
      .update(`${header}.${payload}`)
      .digest("base64url");

    return {
      token: `${header}.${payload}.${signature}`,
      expiresInSeconds,
    };
  }

  verifyAccessToken(token: string): JwtPayload | null {
    const parts = token.split(".");
    if (parts.length !== 3) {
      return null;
    }
    const [header, payload, signature] = parts;
    const secret = this.getJwtSecret();
    const expectedSig = createHmac("sha256", secret)
      .update(`${header}.${payload}`)
      .digest("base64url");

    const sigBuf = Buffer.from(signature);
    const expectedBuf = Buffer.from(expectedSig);
    if (
      sigBuf.length !== expectedBuf.length ||
      !timingSafeEqual(sigBuf, expectedBuf)
    ) {
      return null;
    }

    try {
      const decoded = JSON.parse(base64UrlDecode(payload)) as JwtPayload;
      const now = Math.floor(Date.now() / 1000);
      if (
        !decoded.sub ||
        !decoded.email ||
        !decoded.role ||
        typeof decoded.exp !== "number" ||
        decoded.exp <= now
      ) {
        return null;
      }
      return decoded;
    } catch {
      return null;
    }
  }

  extractTokenFromHeaders(headers: {
    authorization?: string;
    cookie?: string;
  }): string | null {
    const authHeader = headers.authorization;
    if (authHeader && authHeader.startsWith("Bearer ")) {
      const bearer = authHeader.slice(7).trim();
      if (bearer) {
        return bearer;
      }
    }

    const cookieHeader = headers.cookie;
    if (!cookieHeader) {
      return null;
    }

    const cookies = cookieHeader.split(";");
    for (const entry of cookies) {
      const idx = entry.indexOf("=");
      if (idx === -1) continue;
      const key = entry.slice(0, idx).trim();
      if (key === AUTH_COOKIE_NAME) {
        return decodeURIComponent(entry.slice(idx + 1).trim());
      }
    }

    return null;
  }

  private getJwtSecret(): string {
    const secret = this.configService.get<string>("JWT_SECRET", "").trim();
    if (!secret) {
      throw new Error("JWT_SECRET is not configured");
    }
    return secret;
  }
}

function base64UrlEncode(value: string): string {
  return Buffer.from(value, "utf8").toString("base64url");
}

function base64UrlDecode(value: string): string {
  return Buffer.from(value, "base64url").toString("utf8");
}
