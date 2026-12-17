import { Injectable, ServiceUnavailableException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { BakongKHQR, IndividualInfo, khqrData } from "bakong-khqr";
import { toDataURL } from "qrcode";

export type PaymentMode = "manual" | "sandbox" | "bakong";
export interface PaymentCode {
  qr: string;
  md5?: string;
  recipient?: string;
  expires?: number;
}

@Injectable()
export class Bakong {
  readonly mode: PaymentMode;
  readonly testInvitation: boolean;
  constructor(private readonly config: ConfigService) {
    const mode = config.get<string>("PAYMENT_MODE", "manual");
    if (mode !== "manual" && mode !== "sandbox" && mode !== "bakong")
      throw new Error("Invalid PAYMENT_MODE");
    if (mode === "sandbox" && !["development", "test"].includes(config.get<string>("NODE_ENV", "")))
      throw new Error("Sandbox requires development or test");
    this.mode = mode;
    this.testInvitation =
      mode === "bakong" &&
      ["development", "test"].includes(config.get<string>("NODE_ENV", "")) &&
      config.get<string>("BAKONG_TEST_INVITATION") === "true";
  }

  private setting(key: string) {
    const value = this.config.get<string>(key)?.trim();
    if (!value) throw new ServiceUnavailableException("Missing " + key);
    return value;
  }

  async create(id: string, cents: number): Promise<PaymentCode> {
    const options = { width: 360, margin: 4 };
    if (this.mode === "sandbox") {
      // Deliberately non-payable, even if someone scans with a real banking app.
      return { qr: await toDataURL("DEMO ONLY - NO TRANSFER " + id, options) };
    }
    const payload = this.config.get<string>("ABA_STATIC_KHQR")?.trim();
    const original =
      payload && BakongKHQR.verify(payload).isValid ? BakongKHQR.decode(payload).data : null;
    if (
      payload &&
      (!original ||
        original.merchantType !== "29" ||
        original.pointofInitiationMethod !== "11" ||
        original.transactionCurrency !== "840" ||
        !original.bakongAccountID ||
        !original.merchantName)
    )
      throw new ServiceUnavailableException("Expected a personal static USD KHQR");
    if (this.mode === "manual") {
      if (payload) return { qr: await toDataURL(payload, { width: 360, margin: 4 }) };
      const qr = this.setting("PAYMENT_QR_URL");
      const url = URL.canParse(qr) ? new URL(qr) : null;
      if (!url || url.protocol !== "https:" || url.username || url.password)
        throw new ServiceUnavailableException("Invalid payment QR");
      return { qr: url.href };
    }
    this.setting("BAKONG_TOKEN");
    const recipient = original?.bakongAccountID ?? this.setting("BAKONG_ACCOUNT_ID");
    const expires = Date.now() + 15 * 60_000;
    const info = new IndividualInfo(
      recipient,
      original?.merchantName ?? this.setting("BAKONG_NAME"),
      original?.merchantCity || this.setting("BAKONG_CITY"),
      {
        amount: cents / 100,
        currency: khqrData.currency.usd,
        billNumber: id,
        expirationTimestamp: expires,
        accountInformation:
          original?.accountInformation ||
          this.config.get<string>("BAKONG_ACCOUNT_INFORMATION")?.trim() ||
          undefined,
        acquiringBank:
          original?.acquiringBank ||
          this.config.get<string>("BAKONG_ACQUIRING_BANK")?.trim() ||
          undefined,
      }
    );
    const result = new BakongKHQR().generateIndividual(info);
    if (result.status.code !== 0 || !result.data?.qr || !/^[a-f0-9]{32}$/.test(result.data.md5))
      throw new ServiceUnavailableException("Check individual KHQR settings");
    return {
      qr: await toDataURL(result.data.qr, options),
      md5: result.data.md5,
      recipient,
      expires,
    };
  }

  private configuredRecipient() {
    const payload = this.config.get<string>("ABA_STATIC_KHQR")?.trim();
    return payload
      ? BakongKHQR.decode(payload).data?.bakongAccountID
      : this.setting("BAKONG_ACCOUNT_ID");
  }

  async verify(md5: string, cents: number, recipient: string) {
    if (
      this.mode !== "bakong" ||
      recipient !== this.configuredRecipient() ||
      !/^[a-f0-9]{32}$/.test(md5)
    )
      throw new ServiceUnavailableException("Check payment configuration");
    const token = this.setting("BAKONG_TOKEN");
    try {
      const response = await fetch("https://api-bakong.nbc.gov.kh/v1/check_transaction_by_md5", {
        method: "POST",
        redirect: "error",
        signal: AbortSignal.timeout(7000),
        headers: { "Content-Type": "application/json", Authorization: "Bearer " + token },
        body: JSON.stringify({ md5 }),
      });
      if (!response.ok) throw new Error();
      const { responseCode, errorCode, data } = (await response.json()) as {
        responseCode: number;
        errorCode?: number;
        data?: { hash: string; amount: number; currency: string; toAccountId: string };
      };
      if (responseCode === 1 && errorCode === 1 && !data) return null;
      if (
        responseCode !== 0 ||
        !data ||
        data.toAccountId !== recipient ||
        data.amount !== cents / 100 ||
        data.currency !== "USD" ||
        typeof data.hash !== "string" ||
        !/^[a-f0-9]{64}$/i.test(data.hash)
      )
        throw new Error();
      return data.hash;
    } catch {
      throw new ServiceUnavailableException("Unable to verify payment. Do not pay again.");
    }
  }
}
