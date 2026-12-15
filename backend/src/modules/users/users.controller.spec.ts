import { Reflector } from "@nestjs/core";
import { Test, TestingModule } from "@nestjs/testing";
import { ROLES_KEY } from "../../common/decorators/roles.decorator";
import type { AuthenticatedUser } from "../../common/guards/jwt-auth.guard";
import { JwtAuthGuard } from "../../common/guards/jwt-auth.guard";
import { RolesGuard } from "../../common/guards/roles.guard";
import { HostProfileController } from "./users.controller";
import { UsersService } from "./users.service";

describe("HostProfileController", () => {
  let controller: HostProfileController;

  const mockUsersService = {
    getHostProfile: jest.fn(),
    updateHostProfile: jest.fn(),
  };

  const mockUser: AuthenticatedUser = {
    id: "64b000000000000000000001",
    email: "host@example.com",
    name: "Sokha Chan",
    phone: "012345678",
    role: "host",
    language: "en",
    status: "active",
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      controllers: [HostProfileController],
      providers: [
        {
          provide: UsersService,
          useValue: mockUsersService,
        },
      ],
    })
      .overrideGuard(JwtAuthGuard)
      .useValue({ canActivate: () => true })
      .overrideGuard(RolesGuard)
      .useValue({ canActivate: () => true })
      .compile();

    controller = module.get<HostProfileController>(HostProfileController);
  });

  it("allows host and admin roles via Roles decorator", () => {
    const reflector = new Reflector();
    const roles = reflector.get<string[]>(ROLES_KEY, HostProfileController);
    expect(roles).toEqual(["host", "admin"]);
  });

  it("delegates getProfile and updateProfile to UsersService for the signed-in user", async () => {
    const profile = {
      ...mockUser,
      notificationPrefs: { rsvpReply: true, reminders: true },
    };
    mockUsersService.getHostProfile.mockResolvedValue(profile);
    mockUsersService.updateHostProfile.mockResolvedValue({
      ...profile,
      language: "km",
    });

    const got = await controller.getProfile(mockUser);
    expect(mockUsersService.getHostProfile).toHaveBeenCalledWith(mockUser.id);
    expect(got).toEqual({ profile });

    const updated = await controller.updateProfile(mockUser, { language: "km" });
    expect(mockUsersService.updateHostProfile).toHaveBeenCalledWith(mockUser.id, {
      language: "km",
    });
    expect(updated.profile.language).toBe("km");
  });
});
