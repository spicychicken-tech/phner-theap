import {
  ConflictException,
  Injectable,
  NotFoundException,
  OnModuleInit,
  ForbiddenException,
} from "@nestjs/common";
import { Bakong } from "./bakong";
import { PaymentStore } from "./payment-store";
import { InjectModel } from "@nestjs/mongoose";
import { HydratedDocument, Model, Types } from "mongoose";
import { Order } from "./order.schema";
import { createHash } from "node:crypto";

const studioPriceCents = 2900;
const liveTestCents = 10;
const starterTemplates = [
  ["gold", "Royal Gold", "មាសរាជវង្ស"],
  ["jade", "Jade Garden", "សួនមរកត"],
  ["rose", "Blush Rose", "កុលាបពណ៌ផ្កាឈូក"],
  ["blue", "Blue Silk", "សូត្រខៀវ"],
  ["orchid", "Orchid Bloom", "ផ្កាអ័រគីដេ"],
  ["pearl", "Ivory Pearl", "គុជខ្យង"],
] as const;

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
    paymentMode: order.paymentMode,
    expiresAt: order.expiresAt,
  };
}

function duplicate(error: unknown) {
  return error instanceof Error && "code" in error && error.code === 11000;
}

function safePreviewImage(value: unknown): value is string {
  return (
    typeof value === "string" &&
    value.length <= 2048 &&
    /^(?:https:\/\/[^\s\\/?#]+\/[^\s\\]+|\/images\/(?:[\w-]+\/)*[\w.-]+\.(?:png|jpe?g|webp|avif|svg))$/i.test(
      value
    )
  );
}

function invitationPreview(record: unknown): { previewImage?: string } {
  if (
    !record ||
    typeof record !== "object" ||
    !("templateSnapshot" in record) ||
    !record.templateSnapshot ||
    typeof record.templateSnapshot !== "object" ||
    !("previewImage" in record.templateSnapshot)
  ) {
    return {};
  }
  return safePreviewImage(record.templateSnapshot.previewImage)
    ? { previewImage: record.templateSnapshot.previewImage }
    : {};
}

@Injectable()
export class OrdersService implements OnModuleInit {
  private readonly orders: Model<Order>;
  constructor(
    @InjectModel(Order.name) live: Model<Order>,
    @InjectModel("SandboxOrder") demo: Model<Order>,
    @InjectModel("LiveTestOrder") liveTest: Model<Order>,
    private readonly gateway: Bakong,
    private readonly payments: PaymentStore
  ) {
    this.orders = gateway.testInvitation ? liveTest : gateway.mode === "sandbox" ? demo : live;
  }

  async onModuleInit() {
    // Enforce both uniqueness constraints before accepting concurrent writes.
    await this.orders.init();
  }

  // Read only the fields needed from PT-027. No guest data or client-supplied ownership.
  async invitations(hostId: string, invitationId?: string) {
    const catalogEnabled = this.gateway.mode === "sandbox" || this.gateway.testInvitation;
    let templates: {
      id: string;
      template: (typeof starterTemplates)[number][0];
      title: string;
      titleKm: string;
      priceCents: number;
      paymentMode: "sandbox" | "bakong";
    }[] = [];

    if (catalogEnabled) {
      // Keep pre-catalog test orders accessible without selling the old placeholder again.
      if (invitationId === hostId) {
        const old = await this.orders.findOne({ hostId, invitationId });
        return old ? [{ id: hostId, title: old.title }] : [];
      }
      const priceCents = this.gateway.testInvitation ? liveTestCents : studioPriceCents;
      const paymentMode: "sandbox" | "bakong" =
        this.gateway.mode === "sandbox" ? "sandbox" : "bakong";
      templates = starterTemplates
        .map(([template, title, titleKm]) => ({
          id: createHash("sha256")
            .update("starter:" + hostId + ":" + template)
            .digest("hex")
            .slice(0, 24),
          template,
          title,
          titleKm,
          priceCents,
          paymentMode,
        }))
        .filter((entry) => !invitationId || entry.id === invitationId);
    }

    const records = await this.orders.db
      .collection("invitations")
      .find(
        {
          hostId: new Types.ObjectId(hostId),
          deletedAt: null,
          status: { $ne: "deleted" },
          ...(invitationId ? { _id: new Types.ObjectId(invitationId) } : {}),
        },
        { projection: { _id: 1, title: 1, "templateSnapshot.previewImage": 1 } }
      )
      .toArray();
    const saved = records.map((record) => ({
      id: record._id.toHexString(),
      title:
        typeof record.title === "string" && record.title.trim()
          ? record.title.trim().slice(0, 120)
          : "Invitation " + record._id.toHexString().slice(-6),
      ...invitationPreview(record),
    }));
    const choices = catalogEnabled ? [...templates, ...saved] : saved;
    return invitationId ? choices.filter((entry) => entry.id === invitationId) : choices;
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
            totalCents: this.gateway.testInvitation ? liveTestCents : studioPriceCents,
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

  async premium(hostId: string, invitationId: string) {
    await this.owned(hostId, invitationId);
    const paid = await this.orders.exists({ hostId, invitationId, status: "paid" });
    return { invitationId, premium: !!paid, sandbox: this.gateway.mode === "sandbox" };
  }

  async paidInvitationIds(hostId: string, invitationIds: string[]) {
    if (!invitationIds.length) return new Set<string>();
    const paid = await this.orders
      .find({
        hostId,
        status: "paid",
        invitationId: { $in: invitationIds.map((id) => new Types.ObjectId(id)) },
      })
      .select("invitationId")
      .lean();
    return new Set(paid.map((order) => order.invitationId.toHexString()));
  }

  async checkout(hostId: string, id: string) {
    const item = await this.orders.findOne({ _id: id, hostId });
    if (!item) throw new NotFoundException("Cart item not found");
    if (item.status === "paid") return view(item);
    if (item.status === "pending") {
      const record = await this.payments.pending(item);
      if (record.status === "paid") return this.publish(item, record);
      if (item.paymentMode !== "bakong" || !item.expiresAt || item.expiresAt.getTime() > Date.now())
        return view(item);
      if (!item.md5 || !item.recipient || this.gateway.mode !== "bakong")
        throw new ConflictException("Cannot renew payment");

      // Always verify the expired code, even if a recent poll was throttled.
      const hash = await this.gateway.verify(item.md5, item.totalCents, item.recipient);
      if (hash) return this.publish(item, await this.payments.settle(id, hash));

      const code = await this.gateway.create(id, item.totalCents);
      if (!code.md5 || !code.expires || code.recipient !== item.recipient)
        throw new ConflictException("Payment details changed");
      // Only one concurrent renewal can replace this code. Keep its key so a
      // retry can finish the SQL update if the payment store was unavailable.
      const renewed = await this.orders.findOneAndUpdate(
        { _id: id, hostId, status: "pending", md5: item.md5 },
        {
          $set: {
            previousMd5: item.md5,
            md5: code.md5,
            qrUrl: code.qr,
            expiresAt: new Date(code.expires),
          },
          $unset: { checkedAt: 1 },
        },
        { new: true }
      );
      if (!renewed) return this.get(hostId, id);
      const payment = await this.payments.pending(renewed);
      return payment.status === "paid" ? this.publish(renewed, payment) : view(renewed);
    }
    await this.owned(hostId, item.invitationId.toHexString());

    const code = await this.gateway.create(id, item.totalCents);
    await this.payments.connect();
    const pending = await this.orders.findOneAndUpdate(
      { _id: id, hostId, status: "cart" },
      {
        $set: {
          status: "pending",
          qrUrl: code.qr,
          paymentMode: this.gateway.mode,
          md5: code.md5,
          recipient: code.recipient,
          expiresAt: code.expires ? new Date(code.expires) : undefined,
        },
      },
      { new: true }
    );
    if (!pending) return this.get(hostId, id);
    await this.payments.pending(pending);
    return view(pending);
  }

  async check(hostId: string, id: string, simulate = false) {
    if (simulate && this.gateway.mode !== "sandbox") throw new ForbiddenException();
    const order = await this.orders.findOne({
      _id: id,
      hostId,
      status: { $in: ["pending", "paid"] },
    });
    if (!order) throw new NotFoundException("Order not found");
    if (order.status === "paid") return view(order);
    const record = await this.payments.pending(order);
    if (record.status === "paid") return this.publish(order, record);
    if (simulate && order.paymentMode === "sandbox")
      return this.publish(order, await this.payments.settle(id, "DEMO-" + id));
    if (order.paymentMode !== "bakong" || !order.md5 || !order.recipient) return view(order);
    const claim = await this.orders.updateOne(
      {
        _id: id,
        hostId,
        status: "pending",
        $or: [{ checkedAt: null }, { checkedAt: { $lt: new Date(Date.now() - 5000) } }],
      },
      { $set: { checkedAt: new Date() } }
    );
    if (!claim.modifiedCount) return view(order);
    const hash = await this.gateway.verify(order.md5, order.totalCents, order.recipient);
    if (!hash) return view(order);
    return this.publish(order, await this.payments.settle(id, hash));
  }

  async confirm(
    adminId: string,
    id: string,
    transfer: { transactionRef: string; amountCents: number; currency: string }
  ) {
    const order = await this.orders.findOne({
      _id: id,
      status: "pending",
      totalCents: transfer.amountCents,
      currency: transfer.currency,
    });
    if (!order || order.paymentMode === "sandbox")
      throw new ConflictException("Expected matching pending order");
    const record = await this.payments.pending(order);
    return this.publish(
      order,
      record.status === "paid"
        ? record
        : await this.payments.settle(id, transfer.transactionRef, adminId)
    );
  }

  private async publish(
    order: HydratedDocument<Order>,
    record: Awaited<ReturnType<PaymentStore["settle"]>>
  ) {
    if (record.status !== "paid" || !record.reference || !record.paid_at)
      throw new ConflictException();
    try {
      const paid = await this.orders.findOneAndUpdate(
        { _id: order._id, hostId: order.hostId, status: "pending" },
        {
          $set: {
            status: "paid",
            transactionRef: record.reference,
            paidAt: record.paid_at,
            verifiedBy: record.verified_by ?? undefined,
          },
        },
        { new: true }
      );
      return paid ? view(paid) : this.get(order.hostId.toHexString(), order._id.toHexString());
    } catch (error) {
      if (duplicate(error)) throw new ConflictException("Transfer already recorded");
      throw error;
    }
  }
}
