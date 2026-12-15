import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";
import {
  User,
  type UserDocument,
  type UserLanguage,
  type UserRole,
  type UserStatus,
} from "../../database/schemas";
import { UpdateHostProfileDto } from "./dto/update-host-profile.dto";

export interface HostProfileResponse {
  id: string;
  email: string;
  name: string;
  phone: string;
  role: UserRole;
  language: UserLanguage;
  status: UserStatus;
  notificationPrefs: {
    rsvpReply: boolean;
    reminders: boolean;
  };
  lastLoginAt?: string;
  createdAt?: string;
  updatedAt?: string;
}

@Injectable()
export class UsersService {
  constructor(
    @InjectModel(User.name)
    private readonly userModel: Model<UserDocument>
  ) {}

  async getHostProfile(userId: string): Promise<HostProfileResponse> {
    const user = await this.userModel.findById(userId).exec();
    if (!user) {
      throw new NotFoundException("Host profile not found");
    }
    return this.serializeProfile(user);
  }

  async updateHostProfile(userId: string, dto: UpdateHostProfileDto): Promise<HostProfileResponse> {
    const user = await this.userModel.findById(userId).exec();
    if (!user) {
      throw new NotFoundException("Host profile not found");
    }

    if (dto.name !== undefined) {
      user.name = dto.name.trim();
    }

    if (dto.phone !== undefined) {
      user.phone = dto.phone;
    }

    if (dto.language !== undefined) {
      user.language = dto.language;
    }

    if (dto.notificationPrefs !== undefined) {
      user.notificationPrefs = {
        rsvpReply: dto.notificationPrefs.rsvpReply ?? user.notificationPrefs?.rsvpReply ?? true,
        reminders: dto.notificationPrefs.reminders ?? user.notificationPrefs?.reminders ?? true,
      };
    }

    const saved = await user.save();
    return this.serializeProfile(saved);
  }

  private serializeProfile(user: UserDocument): HostProfileResponse {
    return {
      id: user._id.toString(),
      email: user.email,
      name: user.name,
      phone: user.phone ?? "",
      role: user.role,
      language: user.language,
      status: user.status,
      notificationPrefs: {
        rsvpReply: user.notificationPrefs?.rsvpReply ?? true,
        reminders: user.notificationPrefs?.reminders ?? true,
      },
      lastLoginAt: user.lastLoginAt?.toISOString(),
      createdAt: user.createdAt?.toISOString(),
      updatedAt: user.updatedAt?.toISOString(),
    };
  }
}
