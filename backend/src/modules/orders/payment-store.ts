import {
  ConflictException,
  Injectable,
  OnModuleDestroy,
  ServiceUnavailableException,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { PGlite } from "@electric-sql/pglite";
import { Pool } from "pg";
import type { HydratedDocument } from "mongoose";
import type { Order } from "./order.schema";

type Row = {
  status: "paid" | "pending";
  reference: string | null;
  verified_by: string | null;
  paid_at: Date | null;
};

@Injectable()
export class PaymentStore implements OnModuleDestroy {
  private pool?: Pool;
  private local?: PGlite;
  private ready?: Promise<void>;
  constructor(private readonly config: ConfigService) {}

  private async query(sql: string, values: unknown[] = []): Promise<Row[]> {
    try {
      if (this.pool) return (await this.pool.query<Row>(sql, values)).rows;
      if (this.local) return (await this.local.query<Row>(sql, values)).rows;
    } catch (error) {
      if (error instanceof Error && "code" in error && error.code === "23505")
        throw new ConflictException("Transfer already recorded");
    }
    throw new ServiceUnavailableException("Payment database unavailable");
  }

  private async init() {
    const url = this.config.get<string>("PAYMENT_DATABASE_URL")?.trim();
    if (url)
      this.pool ??= new Pool({ connectionString: url, connectionTimeoutMillis: 5000, max: 5 });
    else if (this.config.get("NODE_ENV") === "test") this.local ??= new PGlite();
    else if (this.config.get("NODE_ENV") === "development")
      this.local ??= new PGlite("./.payment-postgres");
    else throw new ServiceUnavailableException("Set PAYMENT_DATABASE_URL");
    await this.query(`CREATE TABLE IF NOT EXISTS invitation_payments (
      order_id text PRIMARY KEY, host_id text NOT NULL, invitation_id text NOT NULL,
      amount_cents integer NOT NULL CHECK (amount_cents > 0), currency text NOT NULL CHECK(currency='USD'),
      mode text NOT NULL CHECK(mode IN ('bakong','manual','sandbox')),
      md5 text UNIQUE, expires_at timestamptz, created_at timestamptz DEFAULT now(),
      status text NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','paid')),
      reference text UNIQUE, verified_by text, paid_at timestamptz
    )`);
  }

  async connect() {
    this.ready ??= this.init().catch((err: unknown) => {
      this.ready = undefined;
      throw err;
    });
    await this.ready;
  }

  // A retry can finish a MongoDB update after PostgreSQL has committed the payment.
  async pending(order: HydratedDocument<Order>) {
    await this.connect();
    const [row] = await this.query(
      `INSERT INTO invitation_payments AS p
      (order_id,host_id,invitation_id,amount_cents,currency,mode,md5,expires_at)
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
      ON CONFLICT (order_id) DO UPDATE SET
        md5=CASE WHEN p.status='pending' THEN excluded.md5 ELSE p.md5 END,
        expires_at=CASE WHEN p.status='pending' THEN excluded.expires_at ELSE p.expires_at END
      WHERE p.host_id=excluded.host_id AND p.invitation_id=excluded.invitation_id
      AND p.amount_cents=excluded.amount_cents AND p.currency=excluded.currency
      AND p.mode=excluded.mode AND (
        p.md5 IS NOT DISTINCT FROM excluded.md5 OR
        (p.mode='bakong' AND p.md5=$9 AND excluded.expires_at > p.expires_at)
      )
      RETURNING status,reference,verified_by,paid_at`,
      [
        order._id.toHexString(),
        order.hostId.toHexString(),
        order.invitationId.toHexString(),
        order.totalCents,
        order.currency,
        order.paymentMode ?? "manual",
        order.md5 ?? null,
        order.expiresAt ?? null,
        order.previousMd5 ?? null,
      ]
    );
    if (!row) throw new ConflictException("Payment details changed");
    return row;
  }

  async settle(id: string, reference: string, admin?: string) {
    const [row] = await this.query(
      `UPDATE invitation_payments SET status='paid',
      reference=$2, verified_by=$3, paid_at=now()
      WHERE order_id=$1 AND status='pending' RETURNING status,reference,verified_by,paid_at`,
      [id, reference.toUpperCase(), admin ?? null]
    );
    if (!row) throw new ConflictException("Payment already recorded");
    return row;
  }

  async onModuleDestroy() {
    await this.pool?.end();
    await this.local?.close();
  }
}
