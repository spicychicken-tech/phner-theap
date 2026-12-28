import { Reflector } from "@nestjs/core";
import { Test, TestingModule } from "@nestjs/testing";
import { ConfigService } from "@nestjs/config";
import { getModelToken } from "@nestjs/mongoose";
import { TokenService } from "../auth/token.service";
import { User } from "../../database/schemas";
import { ROLES_KEY } from "../../common/decorators/roles.decorator";
import { AdminCategoriesController, CategoriesController } from "./categories.controller";
import { CategoriesService } from "./categories.service";

describe("Categories Controllers", () => {
  let adminController: AdminCategoriesController;
  let publicController: CategoriesController;

  const mockCategoriesService = {
    findAllForAdmin: jest.fn(),
    findOneForAdmin: jest.fn(),
    findPublicActive: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    updateStatus: jest.fn(),
    reorder: jest.fn(),
    remove: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      controllers: [AdminCategoriesController, CategoriesController],
      providers: [
        { provide: ConfigService, useValue: {} },
        { provide: TokenService, useValue: {} },
        { provide: getModelToken(User.name), useValue: {} },
        {
          provide: CategoriesService,
          useValue: mockCategoriesService,
        },
      ],
    }).compile();

    adminController = module.get<AdminCategoriesController>(AdminCategoriesController);
    publicController = module.get<CategoriesController>(CategoriesController);
  });

  it("protects AdminCategoriesController with the admin role decorator", () => {
    const reflector = new Reflector();
    const roles = reflector.get<string[]>(ROLES_KEY, AdminCategoriesController);
    expect(roles).toEqual(["admin"]);
  });

  it("delegates AdminCategoriesController CRUD methods to CategoriesService", async () => {
    const mockResponse = {
      data: [],
      meta: {
        total: 0,
        totalAll: 0,
        activeCount: 0,
        hiddenCount: 0,
        page: 1,
        limit: 20,
        totalPages: 1,
      },
    };
    mockCategoriesService.findAllForAdmin.mockResolvedValue(mockResponse);

    const query = { page: 1, limit: 20, status: "all" as const };
    expect(await adminController.findAll(query)).toEqual(mockResponse);

    const mockCategory = { slug: "wedding", name: { en: "Wedding", km: "ពិធីមង្គលការ" } };
    mockCategoriesService.findOneForAdmin.mockResolvedValue(mockCategory);
    expect(await adminController.findOne("wedding")).toEqual(mockCategory);

    mockCategoriesService.create.mockResolvedValue(mockCategory);
    expect(await adminController.create({ name: mockCategory.name })).toEqual(mockCategory);

    mockCategoriesService.update.mockResolvedValue(mockCategory);
    expect(await adminController.update("wedding", { icon: "gem" })).toEqual(mockCategory);

    mockCategoriesService.updateStatus.mockResolvedValue({ ...mockCategory, isActive: false });
    expect(await adminController.updateStatus("wedding", { isActive: false })).toEqual({
      ...mockCategory,
      isActive: false,
    });

    mockCategoriesService.reorder.mockResolvedValue({ updatedCount: 1 });
    expect(await adminController.reorder({ orderedIds: ["64b000000000000000000001"] })).toEqual({
      updatedCount: 1,
    });

    mockCategoriesService.remove.mockResolvedValue({ deleted: true, slug: "wedding" });
    expect(await adminController.remove("wedding")).toEqual({
      deleted: true,
      slug: "wedding",
    });
  });

  it("delegates public CategoriesController.findActive to CategoriesService", async () => {
    mockCategoriesService.findPublicActive.mockResolvedValue({ data: [] });

    const result = await publicController.findActive();

    expect(mockCategoriesService.findPublicActive).toHaveBeenCalledTimes(1);
    expect(result).toEqual({ data: [] });
  });
});
