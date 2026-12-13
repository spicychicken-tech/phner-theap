import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import type { Request } from "express";
import { Model } from "mongoose";
import {
  User,
  type UserDocument,
  type UserLanguage,
  type UserRole,
  type UserStatus,
} from "../../database/schemas";
import { TokenService } from "../../modules/auth/token.service";

export interface AuthenticatedUser {
  id: string;
  email: string;
  name: string;
  phone: string;
  role: UserRole;
  language: UserLanguage;
  status: UserStatus;
}

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private readonly tokenService: TokenService,
    @InjectModel(User.name) private readonly userModel: Model<UserDocument>
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context
      .switchToHttp()
      .getRequest<Request & { user?: AuthenticatedUser }>();

    const token = this.tokenService.extractTokenFromHeaders({
      authorization: request.headers.authorization,
      cookie: request.headers.cookie,
    });

    if (!token) {
      throw new UnauthorizedException("Authentication required");
    }

    const payload = this.tokenService.verifyAccessToken(token);
    if (!payload) {
      throw new UnauthorizedException("Invalid or expired session");
    }

    const user = await this.userModel.findById(payload.sub).exec();
    if (!user) {
      throw new UnauthorizedException("Account not found");
    }

    if (user.status !== "active") {
      throw new ForbiddenException("Your account has been suspended");
    }

    request.user = {
      id: user._id.toString(),
      email: user.email,
      name: user.name,
      phone: user.phone ?? "",
      role: user.role,
      language: user.language,
      status: user.status,
    };

    return true;
  }
}
