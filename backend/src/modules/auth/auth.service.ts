import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  Logger,
  UnauthorizedException,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";
import type { AuthenticatedUser } from "../../common/guards/jwt-auth.guard";
import { User, type UserDocument } from "../../database/schemas";
import { ChangePasswordDto } from "./dto/change-password.dto";
import { ForgotPasswordDto } from "./dto/forgot-password.dto";
import { LoginDto } from "./dto/login.dto";
import { RegisterDto } from "./dto/register.dto";
import { ResetPasswordDto } from "./dto/reset-password.dto";
import { VerifyResetCodeDto } from "./dto/verify-reset-code.dto";
import { MailService } from "./mail.service";
import { TokenService } from "./token.service";

const RESET_TOKEN_TTL_MS = 30 * 60 * 1000; // 30 minutes

export interface AuthSessionResult {
  user: AuthenticatedUser;
  accessToken: string;
  expiresInSeconds: number;
}

export interface ForgotPasswordResult {
  message: string;
  devResetCode?: string;
  devResetToken?: string;
  devResetUrl?: string;
}

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    @InjectModel(User.name) private readonly userModel: Model<UserDocument>,
    private readonly tokenService: TokenService,
    private readonly configService: ConfigService,
    private readonly mailService?: MailService
  ) {}

  async register(dto: RegisterDto): Promise<AuthSessionResult> {
    const email = dto.email.trim().toLowerCase();
    const existing = await this.userModel.findOne({ email }).lean().exec();
    if (existing) {
      throw new ConflictException("An account with this email already exists");
    }

    const passwordHash = await this.tokenService.hashPassword(dto.password);

    const created = await this.userModel.create({
      name: dto.name.trim(),
      email,
      passwordHash,
      phone: dto.phone?.trim() ?? "",
      language: dto.language ?? "en",
      role: "host",
      status: "active",
      lastLoginAt: new Date(),
    });

    return this.buildSession(created);
  }

  async login(dto: LoginDto): Promise<AuthSessionResult> {
    const email = dto.email.trim().toLowerCase();
    const user = await this.userModel
      .findOne({ email })
      .select("+passwordHash")
      .exec();

    if (!user) {
      throw new UnauthorizedException("Invalid email or password");
    }

    const isPasswordValid = await this.tokenService.verifyPassword(
      dto.password,
      user.passwordHash
    );
    if (!isPasswordValid) {
      throw new UnauthorizedException("Invalid email or password");
    }

    if (user.status !== "active") {
      throw new ForbiddenException("Your account has been suspended");
    }

    user.lastLoginAt = new Date();
    await user.save();

    return this.buildSession(user);
  }

  async loginAdmin(dto: LoginDto): Promise<AuthSessionResult> {
    const email = dto.email.trim().toLowerCase();
    const user = await this.userModel
      .findOne({ email })
      .select("+passwordHash")
      .exec();

    if (!user) {
      throw new UnauthorizedException("Invalid email or password");
    }

    if (user.status !== "active") {
      throw new UnauthorizedException("This account is suspended");
    }

    const isValid = await this.tokenService.verifyPassword(
      dto.password,
      user.passwordHash
    );
    if (!isValid) {
      throw new UnauthorizedException("Invalid email or password");
    }

    if (user.role !== "admin") {
      throw new ForbiddenException("Admin access is required for this portal");
    }

    user.lastLoginAt = new Date();
    await user.save();

    return this.buildSession(user);
  }

  async forgotPassword(dto: ForgotPasswordDto): Promise<ForgotPasswordResult> {
    const genericMessage = "Verification code sent. Please check your inbox.";
    const email = dto.email.trim().toLowerCase();
    const user = await this.userModel.findOne({ email }).exec();

    if (!user || user.status !== "active") {
      return { message: genericMessage };
    }

    const { rawCode, codeHash } = this.tokenService.generateResetCode();
    user.passwordReset = {
      tokenHash: codeHash,
      expiresAt: new Date(Date.now() + RESET_TOKEN_TTL_MS),
    };
    await user.save();

    const emailSent = this.mailService
      ? await this.mailService.sendPasswordResetCode(email, rawCode)
      : false;

    const nodeEnv = this.configService.get<string>("NODE_ENV", "development");

    if (!emailSent && nodeEnv !== "production") {
      this.logger.log(`Password reset code for ${email}: ${rawCode}`);
      return {
        message: genericMessage,
        devResetCode: rawCode,
      };
    }

    return { message: genericMessage };
  }

  async verifyResetCode(dto: VerifyResetCodeDto): Promise<{ valid: true }> {
    const email = dto.email.trim().toLowerCase();
    const codeHash = this.tokenService.hashResetToken(dto.code.trim());
    const user = await this.userModel
      .findOne({
        email,
        "passwordReset.tokenHash": codeHash,
        "passwordReset.expiresAt": { $gt: new Date() },
      })
      .select("+passwordReset")
      .exec();

    if (!user) {
      throw new BadRequestException("Invalid or expired verification code");
    }

    return { valid: true };
  }

  async resetPassword(dto: ResetPasswordDto): Promise<AuthSessionResult> {
    const rawSecret = (dto.code ?? dto.token ?? "").trim();
    if (!rawSecret) {
      throw new BadRequestException("Verification code is required");
    }

    const tokenHash = this.tokenService.hashResetToken(rawSecret);
    const query: Record<string, unknown> = {
      "passwordReset.tokenHash": tokenHash,
      "passwordReset.expiresAt": { $gt: new Date() },
    };
    if (dto.email) {
      query.email = dto.email.trim().toLowerCase();
    }

    const user = await this.userModel
      .findOne(query)
      .select("+passwordHash +passwordReset")
      .exec();

    if (!user) {
      throw new BadRequestException("Invalid or expired verification code");
    }

    user.passwordHash = await this.tokenService.hashPassword(dto.newPassword);
    user.passwordReset = undefined;
    user.lastLoginAt = new Date();
    await user.save();

    return this.buildSession(user);
  }

  async changePassword(
    userId: string,
    dto: ChangePasswordDto
  ): Promise<{ message: string }> {
    const user = await this.userModel
      .findById(userId)
      .select("+passwordHash")
      .exec();

    if (!user) {
      throw new UnauthorizedException("Account not found");
    }

    const isCurrentValid = await this.tokenService.verifyPassword(
      dto.currentPassword,
      user.passwordHash
    );
    if (!isCurrentValid) {
      throw new UnauthorizedException("Current password is incorrect");
    }

    if (dto.currentPassword === dto.newPassword) {
      throw new BadRequestException(
        "New password must be different from your current password"
      );
    }

    user.passwordHash = await this.tokenService.hashPassword(dto.newPassword);
    await user.save();

    return { message: "Password updated successfully" };
  }

  private buildSession(user: UserDocument): AuthSessionResult {
    const safeUser: AuthenticatedUser = {
      id: user._id.toString(),
      email: user.email,
      name: user.name,
      phone: user.phone ?? "",
      role: user.role,
      language: user.language,
      status: user.status,
    };

    const { token, expiresInSeconds } = this.tokenService.signAccessToken({
      id: safeUser.id,
      email: safeUser.email,
      role: safeUser.role,
    });

    return {
      user: safeUser,
      accessToken: token,
      expiresInSeconds,
    };
  }
}
