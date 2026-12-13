import { Injectable, Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import * as nodemailer from "nodemailer";

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);
  private transporter: nodemailer.Transporter | null = null;

  constructor(private readonly configService: ConfigService) {
    const user = this.configService.get<string>("SMTP_USER", "").trim();
    const pass = this.configService.get<string>("SMTP_PASS", "").trim();

    if (user && pass) {
      const host = this.configService.get<string>("SMTP_HOST", "smtp.gmail.com");
      const port = Number(this.configService.get<string>("SMTP_PORT", "465"));
      this.transporter = nodemailer.createTransport({
        host,
        port,
        secure: port === 465,
        auth: { user, pass },
      });
    }
  }

  isConfigured(): boolean {
    return this.transporter !== null;
  }

  async sendPasswordResetCode(
    toEmail: string,
    code: string
  ): Promise<boolean> {
    if (!this.transporter) {
      this.logger.warn(
        `SMTP_USER / SMTP_PASS not configured. Skipping email send to ${toEmail}.`
      );
      return false;
    }

    const fromAddress =
      this.configService.get<string>("SMTP_FROM", "").trim() ||
      `Phner Theap <${this.configService.get<string>("SMTP_USER", "")}>`;

    await this.transporter.sendMail({
      from: fromAddress,
      to: toEmail,
      subject: "Phner Theap — Your 6-digit password reset code",
      text: [
        `Your Phner Theap password verification code is: ${code}`,
        "",
        "This code expires in 15 minutes. If you did not request this, you can safely ignore this email.",
        "",
        `លេខកូដផ្ទៀងផ្ទាត់ពាក្យសម្ងាត់ Phner Theap របស់អ្នកគឺ៖ ${code}`,
        "លេខកូដនេះមានសុពលភាព ១៥ នាទី។",
      ].join("\n"),
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 24px; border: 1px solid #f1dfe2; border-radius: 16px; background: #ffffff; color: #1f2433;">
          <div style="text-align: center; margin-bottom: 20px;">
            <p style="margin: 0; font-size: 12px; letter-spacing: 2px; color: #a45163; font-weight: bold;">PHNER THEAP · ផ្ញើធៀប</p>
            <h2 style="margin: 8px 0 0; color: #48232d;">Password Reset Code</h2>
          </div>
          <p style="font-size: 14px; line-height: 1.6; color: #512b35;">
            Use the 6-digit verification code below to reset your password. This code expires in <strong>15 minutes</strong>.
          </p>
          <div style="margin: 24px 0; padding: 16px; border-radius: 12px; background: #fff7f6; border: 1px solid #f1dfe2; text-align: center;">
            <span style="font-size: 32px; font-weight: bold; letter-spacing: 8px; color: #48232d;">${code}</span>
          </div>
          <p style="font-size: 13px; line-height: 1.6; color: #5a6478;">
            លេខកូដផ្ទៀងផ្ទាត់របស់អ្នកមានសុពលភាព ១៥ នាទី។ ប្រសិនបើអ្នកមិនបានស្នើសុំទេ សូមមិនអើពើនឹងអ៊ីមែលនេះ។
          </p>
        </div>
      `,
    });

    this.logger.log(`Sent password reset code email to ${toEmail}`);
    return true;
  }
}
