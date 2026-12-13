import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Res,
  UseGuards,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { ApiBearerAuth, ApiOperation, ApiTags } from "@nestjs/swagger";
import { Throttle } from "@nestjs/throttler";
import type { Response } from "express";
import { CurrentUser } from "../../common/decorators/current-user.decorator";
import { Roles } from "../../common/decorators/roles.decorator";
import {
  type AuthenticatedUser,
  JwtAuthGuard,
} from "../../common/guards/jwt-auth.guard";
import { RolesGuard } from "../../common/guards/roles.guard";
import { AuthService } from "./auth.service";
import { ChangePasswordDto } from "./dto/change-password.dto";
import { ForgotPasswordDto } from "./dto/forgot-password.dto";
import { LoginDto } from "./dto/login.dto";
import { RegisterDto } from "./dto/register.dto";
import { ResetPasswordDto } from "./dto/reset-password.dto";
import { VerifyResetCodeDto } from "./dto/verify-reset-code.dto";
import { AUTH_COOKIE_NAME } from "./token.service";

@ApiTags("Auth")
@Controller("auth")
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly configService: ConfigService
  ) {}

  @Post("register")
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @ApiOperation({ summary: "Sign up a new Host account" })
  async register(
    @Body() dto: RegisterDto,
    @Res({ passthrough: true }) res: Response
  ) {
    const session = await this.authService.register(dto);
    this.setAuthCookie(res, session.accessToken, session.expiresInSeconds);
    return { user: session.user };
  }

  @Post("login")
  @HttpCode(HttpStatus.OK)
  @Throttle({ default: { limit: 15, ttl: 60_000 } })
  @ApiOperation({ summary: "Sign in with email and password" })
  async login(
    @Body() dto: LoginDto,
    @Res({ passthrough: true }) res: Response
  ) {
    const session = await this.authService.login(dto);
    this.setAuthCookie(res, session.accessToken, session.expiresInSeconds);
    return { user: session.user };
  }

  @Post("logout")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "Sign out and clear auth session cookie" })
  logout(@Res({ passthrough: true }) res: Response) {
    this.clearAuthCookie(res);
    return { message: "Signed out successfully" };
  }

  @Get("me")
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: "Get currently authenticated user profile" })
  me(@CurrentUser() user: AuthenticatedUser) {
    return { user };
  }

  @Post("admin/login")
  @HttpCode(HttpStatus.OK)
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @ApiOperation({ summary: "Sign in as an Admin user" })
  async adminLogin(
    @Body() dto: LoginDto,
    @Res({ passthrough: true }) res: Response
  ) {
    const session = await this.authService.loginAdmin(dto);
    this.setAuthCookie(res, session.accessToken, session.expiresInSeconds);
    return { user: session.user };
  }

  @Get("admin-check")
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("admin")
  @ApiBearerAuth()
  @ApiOperation({ summary: "Verify Admin role access" })
  adminCheck(@CurrentUser() user: AuthenticatedUser) {
    return { ok: true, role: user.role, user };
  }

  @Get("host-check")
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("host", "admin")
  @ApiBearerAuth()
  @ApiOperation({ summary: "Verify Host role access" })
  hostCheck(@CurrentUser() user: AuthenticatedUser) {
    return { ok: true, role: user.role };
  }

  @Post("forgot-password")
  @HttpCode(HttpStatus.OK)
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @ApiOperation({ summary: "Request a 6-digit password reset code" })
  forgotPassword(@Body() dto: ForgotPasswordDto) {
    return this.authService.forgotPassword(dto);
  }

  @Post("verify-reset-code")
  @HttpCode(HttpStatus.OK)
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @ApiOperation({ summary: "Verify a 6-digit password reset code" })
  verifyResetCode(@Body() dto: VerifyResetCodeDto) {
    return this.authService.verifyResetCode(dto);
  }

  @Post("reset-password")
  @HttpCode(HttpStatus.OK)
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @ApiOperation({ summary: "Set a new password using a verified code" })
  async resetPassword(
    @Body() dto: ResetPasswordDto,
    @Res({ passthrough: true }) res: Response
  ) {
    const session = await this.authService.resetPassword(dto);
    this.setAuthCookie(res, session.accessToken, session.expiresInSeconds);
    return {
      message: "Password has been renewed successfully",
      user: session.user,
    };
  }

  @Post("change-password")
  @HttpCode(HttpStatus.OK)
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: "Renew password while signed in" })
  changePassword(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: ChangePasswordDto
  ) {
    return this.authService.changePassword(user.id, dto);
  }

  private setAuthCookie(
    res: Response,
    token: string,
    expiresInSeconds: number
  ): void {
    const isProd =
      this.configService.get<string>("NODE_ENV", "development") ===
      "production";
    res.cookie(AUTH_COOKIE_NAME, token, {
      httpOnly: true,
      secure: isProd,
      sameSite: "lax",
      path: "/",
      maxAge: expiresInSeconds * 1000,
    });
  }

  private clearAuthCookie(res: Response): void {
    const isProd =
      this.configService.get<string>("NODE_ENV", "development") ===
      "production";
    res.clearCookie(AUTH_COOKIE_NAME, {
      httpOnly: true,
      secure: isProd,
      sameSite: "lax",
      path: "/",
    });
  }
}
