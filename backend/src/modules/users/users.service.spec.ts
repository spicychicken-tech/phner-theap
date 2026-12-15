import { NotFoundException } from "@nestjs/common";
import { getModelToken } from "@nestjs/mongoose";
import { Test, TestingModule } from "@nestjs/testing";
import { Types } from "mongoose";
import { User } from "../../database/schemas";
import { UsersService } from "./users.service";

describe("UsersService", () => {
  let service: UsersService;

  const mockUserModel = {
    findById: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        {
          provide: getModelToken(User.name),
          useValue: mockUserModel,
        },
      ],
    }).compile();

    service = module.get<UsersService>(UsersService);
  });

  it("returns sanitized host profile and throws NotFoundException when missing", async () => {
    const userId = new Types.ObjectId();
    const doc = {
      _id: userId,
      email: "host@example.com",
      name: "Sokha Chan",
      phone: "012345678",
      role: "host",
      language: "en",
      status: "active",
      notificationPrefs: { rsvpReply: true, reminders: false },
      createdAt: new Date("2026-12-01T00:00:00.000Z"),
    };

    mockUserModel.findById.mockReturnValueOnce({
      exec: jest.fn().mockResolvedValue(doc),
    });

    const profile = await service.getHostProfile(userId.toHexString());
    expect(profile).toEqual({
      id: userId.toHexString(),
      email: "host@example.com",
      name: "Sokha Chan",
      phone: "012345678",
      role: "host",
      language: "en",
      status: "active",
      notificationPrefs: { rsvpReply: true, reminders: false },
      lastLoginAt: undefined,
      createdAt: "2026-12-01T00:00:00.000Z",
      updatedAt: undefined,
    });

    mockUserModel.findById.mockReturnValueOnce({
      exec: jest.fn().mockResolvedValue(null),
    });

    await expect(service.getHostProfile(userId.toHexString())).rejects.toThrow(NotFoundException);
  });

  it("updates name, phone, language, and merges notificationPrefs cleanly", async () => {
    const userId = new Types.ObjectId();
    const doc = {
      _id: userId,
      email: "host@example.com",
      name: "Old Name",
      phone: "012345678",
      role: "host",
      language: "en",
      status: "active",
      notificationPrefs: { rsvpReply: true, reminders: true },
      save: jest.fn(),
    };
    doc.save.mockResolvedValue(doc);

    mockUserModel.findById.mockReturnValueOnce({
      exec: jest.fn().mockResolvedValue(doc),
    });

    const updated = await service.updateHostProfile(userId.toHexString(), {
      name: "New Host Name",
      phone: "",
      language: "km",
      notificationPrefs: { reminders: false },
    });

    expect(doc.save).toHaveBeenCalledTimes(1);
    expect(updated.name).toBe("New Host Name");
    expect(updated.phone).toBe("");
    expect(updated.language).toBe("km");
    expect(updated.notificationPrefs).toEqual({ rsvpReply: true, reminders: false });
  });
});
