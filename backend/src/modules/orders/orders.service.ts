import {
  ConflictException,
  Injectable,
  NotFoundException,
  OnModuleInit,
  ServiceUnavailableException,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { InjectModel } from "@nestjs/mongoose";
import { HydratedDocument, Model, Types } from "mongoose";
import { Order } from "./order.schema";

const studioPriceCents = 2900;

function view(order: HydratedDocument<Order>) {
  return {
    id: order._id.toHexString(),
    invitationId: order.invitationId.toHexString(),
    title: order.title,
    status: order.status,
    totalCents: order.totalCents,
    currency: order.currency,
    qrUrl: order.status === "pending" ? order.qrUrl : undefined,
    paidAt: order.paidAt,
  };
}

function duplicate(error: unknown) {
  return error instanceof Error && "code" in error && error.code === 11000;
}

@Injectable()
export class OrdersService implements OnModuleInit {
  constructor(
    @InjectModel(Order.name) private readonly orders: Model<Order>,
    private readonly config: ConfigService
  ) {}

  async onModuleInit() {
    // Enforce both uniqueness constraints before accepting concurrent writes.
    await this.orders.init();
  }

  // Read only the fields needed from PT-027. No guest data or client-supplied ownership.
  async invitations(hostId: string, invitationId?: string) {
    const records = await this.orders.db
      .collection("invitations")
      .find(
        {
          hostId: new Types.ObjectId(hostId),
          deletedAt: null,
          status: { $ne: "deleted" },
          ...(invitationId ? { _id: new Types.ObjectId(invitationId) } : {}),
        },
        { projection: { _id: 1, title: 1 } }
      )
      .toArray();
    return records.map((record) => ({
      id: record._id.toHexString(),
      title:
        typeof record.title === "string" && record.title.trim()
          ? record.title.trim().slice(0, 120)
          : "Invitation " + record._id.toHexString().slice(-6),
    }));
  }

  private async owned(hostId: string, invitationId: string) {
    const [item] = await this.invitations(hostId, invitationId);
    if (!item) throw new NotFoundException("Invitation not found");
    return item;
  }

  async add(hostId: string, invitationId: string) {
    const { title } = await this.owned(hostId, invitationId);
    const key = { hostId, invitationId };
    try {
      const order = await this.orders.findOneAndUpdate(
        key,
        {
          $setOnInsert: {
            title,
            status: "cart",
            totalCents: studioPriceCents,
            currency: "USD",
          },
        },
        { upsert: true, new: true, runValidators: true }
      );
      if (order.status !== "cart") throw new ConflictException("Invitation already ordered");
      return view(order);
    } catch (error) {
      if (!duplicate(error)) throw error;
      const existing = await this.orders.findOne({ ...key, status: "cart" });
      if (!existing) throw new ConflictException("Invitation already ordered");
      return view(existing);
    }
  }

  async list(hostId: string, cart: boolean) {
    const rows = await this.orders
      .find({ hostId, status: cart ? "cart" : { $in: ["pending", "paid"] } })
      .sort({ _id: -1 });
    return rows.map(view);
  }

  async remove(hostId: string, id: string) {
    const result = await this.orders.deleteOne({ _id: id, hostId, status: "cart" });
    if (!result.deletedCount) throw new NotFoundException("Cart item not found");
  }

  async get(hostId: string | null, id: string) {
    const order = await this.orders.findOne({
      _id: id,
      ...(hostId === null ? {} : { hostId }),
      status: { $in: ["pending", "paid"] },
    });
    if (!order) throw new NotFoundException("Order not found");
    return view(order);
  }

  async checkout(hostId: string, id: string) {
    const item = await this.orders.findOne({ _id: id, hostId });
    if (!item) throw new NotFoundException("Cart item not found");
    if (item.status !== "cart") return view(item);
    await this.owned(hostId, item.invitationId.toHexString());
    const qrUrl = this.config.get<string>("PAYMENT_QR_URL")?.trim();
    const url = qrUrl && URL.canParse(qrUrl) ? new URL(qrUrl) : null;
    if (!url || url.protocol !== "https:" || url.username || url.password) {
      throw new ServiceUnavailableException("Merchant QR is not configured");
    }
    const pending = await this.orders.findOneAndUpdate(
      { _id: id, hostId, status: "cart" },
      { $set: { status: "pending", qrUrl: url.href } },
      { new: true }
    );
    return pending ? view(pending) : this.get(hostId, id);
  }

  async confirm(
    adminId: string,
    id: string,
    transfer: { transactionRef: string; amountCents: number; currency: string }
  ) {
    const transactionRef = transfer.transactionRef.toUpperCase();
    try {
      const paid = await this.orders.findOneAndUpdate(
        {
          _id: id,
          status: "pending",
          totalCents: transfer.amountCents,
          currency: transfer.currency,
        },
        { $set: { status: "paid", transactionRef, verifiedBy: adminId, paidAt: new Date() } },
        { new: true }
      );
      if (!paid)
        throw new ConflictException("Expected a pending order with the same amount and currency");
      return view(paid);
    } catch (error) {
      if (duplicate(error)) throw new ConflictException("Transfer already recorded");
      throw error;
    }
  }
}
