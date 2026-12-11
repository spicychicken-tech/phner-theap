import { ConflictException, NotFoundException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { getModelToken } from "@nestjs/mongoose";
import { Test, TestingModule } from "@nestjs/testing";
import { Types } from "mongoose";
import { Category } from "../../database/schemas/category.schema";
import { DEFAULT_CATEGORIES } from "../../database/seeds/categories.seed";
import { CategoriesService } from "./categories.service";

interface ChainQueryMock<T> {
  sort: jest.Mock<ChainQueryMock<T>, [unknown]>;
  skip: jest.Mock<ChainQueryMock<T>, [number]>;
  limit: jest.Mock<ChainQueryMock<T>, [number]>;
  select: jest.Mock<ChainQueryMock<T>, [unknown]>;
  lean: jest.Mock<ChainQueryMock<T>, []>;
  exec: jest.Mock<Promise<T>, []>;
}

function createFindChain<T>(result: T): ChainQueryMock<T> {
  const chain = {} as ChainQueryMock<T>;
  chain.sort = jest.fn<ChainQueryMock<T>, [unknown]>(() => chain);
  chain.skip = jest.fn<ChainQueryMock<T>, [number]>(() => chain);
  chain.limit = jest.fn<ChainQueryMock<T>, [number]>(() => chain);
  chain.select = jest.fn<ChainQueryMock<T>, [unknown]>(() => chain);
  chain.lean = jest.fn<ChainQueryMock<T>, []>(() => chain);
  chain.exec = jest.fn<Promise<T>, []>(() => Promise.resolve(result));
  return chain;
}

describe("CategoriesService", () => {
  let service: CategoriesService;

  const mockCategoryModel = {
    find: jest.fn(),
    findOne: jest.fn(),
    findOneAndUpdate: jest.fn(),
    findOneAndDelete: jest.fn(),
    create: jest.fn(),
    countDocuments: jest.fn(),
    bulkWrite: jest.fn(),
  };

  const mockConfigService = {
    get: jest.fn().mockReturnValue("test"),
  };

  const sampleWedding: Category = {
    slug: "wedding",
    name: { en: "Wedding", km: "ពិធីមង្គលការ" },
    description: {
      en: "Traditional Khmer and modern wedding ceremony invitations.",
      km: "ធៀបអញ្ជើញសម្រាប់ពិធីមង្គលការបែបប្រពៃណីខ្មែរ និងសម័យទំនើប។",
    },
    icon: "heart",
    sortOrder: 1,
    isActive: true,
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CategoriesService,
        {
          provide: getModelToken(Category.name),
          useValue: mockCategoryModel,
        },
        {
          provide: ConfigService,
          useValue: mockConfigService,
        },
      ],
    }).compile();

    service = module.get<CategoriesService>(CategoriesService);
  });

  it("seeds default bilingual categories idempotently via bulkWrite", async () => {
    mockCategoryModel.bulkWrite.mockResolvedValue({ upsertedCount: DEFAULT_CATEGORIES.length });
    mockCategoryModel.countDocuments.mockReturnValue({
      exec: jest.fn().mockResolvedValue(DEFAULT_CATEGORIES.length),
    });

    const result = await service.seedDefaults();

    expect(mockCategoryModel.bulkWrite).toHaveBeenCalledTimes(1);
    expect(result).toEqual({
      insertedCount: DEFAULT_CATEGORIES.length,
      totalCount: DEFAULT_CATEGORIES.length,
    });
  });

  it("lists categories for Admin with pagination and status counts", async () => {
    const findChain = createFindChain([sampleWedding]);
    mockCategoryModel.find.mockReturnValue(findChain);
    mockCategoryModel.countDocuments
      .mockReturnValueOnce({ exec: jest.fn().mockResolvedValue(13) })
      .mockReturnValueOnce({ exec: jest.fn().mockResolvedValue(11) })
      .mockReturnValueOnce({ exec: jest.fn().mockResolvedValue(2) });

    const response = await service.findAllForAdmin({ page: 1, limit: 20, status: "all" });

    expect(mockCategoryModel.find).toHaveBeenCalledWith({});
    expect(findChain.sort).toHaveBeenCalledWith({ sortOrder: 1, createdAt: 1 });
    expect(response.data).toEqual([sampleWedding]);
    expect(response.meta).toEqual({
      total: 13,
      totalAll: 13,
      activeCount: 11,
      hiddenCount: 2,
      page: 1,
      limit: 20,
      totalPages: 1,
    });
  });

  it("applies status filter and escapes regex metacharacters in search queries", async () => {
    const findChain = createFindChain([sampleWedding]);
    mockCategoryModel.find.mockReturnValue(findChain);
    mockCategoryModel.countDocuments
      .mockReturnValueOnce({ exec: jest.fn().mockResolvedValue(1) })
      .mockReturnValueOnce({ exec: jest.fn().mockResolvedValue(11) })
      .mockReturnValueOnce({ exec: jest.fn().mockResolvedValue(2) });

    await service.findAllForAdmin({
      page: 1,
      limit: 10,
      status: "active",
      search: "wedding+(khmer)*",
    });

    const firstCall = mockCategoryModel.find.mock.calls[0] as unknown[];
    const calledFilter = firstCall[0] as {
      isActive?: boolean;
      $or?: Array<Record<string, RegExp>>;
    };
    expect(calledFilter.isActive).toBe(true);
    expect(calledFilter.$or).toHaveLength(5);
    expect(calledFilter.$or?.[0]["name.en"].source).toBe("wedding\\+\\(khmer\\)\\*");
  });

  it("looks up a single category by valid ObjectId or slug and throws 404 when missing", async () => {
    const validId = new Types.ObjectId().toHexString();
    mockCategoryModel.findOne.mockReturnValueOnce({
      lean: jest.fn().mockReturnValue({
        exec: jest.fn().mockResolvedValue(sampleWedding),
      }),
    });

    const found = await service.findOneForAdmin(validId);
    expect(found).toEqual(sampleWedding);

    mockCategoryModel.findOne.mockReturnValueOnce({
      lean: jest.fn().mockReturnValue({
        exec: jest.fn().mockResolvedValue(null),
      }),
    });

    await expect(service.findOneForAdmin("non-existent")).rejects.toThrow(NotFoundException);
  });

  it("returns only active categories sorted by sortOrder for public listing", async () => {
    const findChain = createFindChain([sampleWedding]);
    mockCategoryModel.find.mockReturnValue(findChain);

    const result = await service.findPublicActive();

    expect(mockCategoryModel.find).toHaveBeenCalledWith({ isActive: true });
    expect(result.data).toEqual([sampleWedding]);
  });

  it("creates a category with auto-generated slug and next sortOrder", async () => {
    mockCategoryModel.findOne
      .mockReturnValueOnce(createFindChain(null))
      .mockReturnValueOnce(createFindChain({ sortOrder: 13 }));

    const createdDoc = {
      slug: "baby-shower",
      name: { en: "Baby Shower", km: "ពិធីស្វាគមន៍ទារក" },
      description: { en: "", km: "" },
      icon: "sparkles",
      sortOrder: 14,
      isActive: true,
    };
    mockCategoryModel.create.mockResolvedValue({
      toObject: jest.fn().mockReturnValue(createdDoc),
    });

    const result = await service.create({
      name: { en: "Baby Shower", km: "ពិធីស្វាគមន៍ទារក" },
    });

    expect(mockCategoryModel.create).toHaveBeenCalledWith(
      expect.objectContaining({
        slug: "baby-shower",
        sortOrder: 14,
        isActive: true,
      })
    );
    expect(result).toEqual(createdDoc);
  });

  it("throws ConflictException when creating a duplicate category slug", async () => {
    mockCategoryModel.findOne.mockReturnValueOnce(createFindChain({ slug: "wedding" }));

    await expect(
      service.create({
        slug: "wedding",
        name: { en: "Wedding", km: "មង្គលការ" },
      })
    ).rejects.toThrow(ConflictException);
  });

  it("updates an existing category and checks slug uniqueness", async () => {
    const existingDoc = {
      _id: new Types.ObjectId(),
      slug: "wedding",
      name: { en: "Wedding", km: "មង្គលការ" },
      description: { en: "", km: "" },
      icon: "heart",
      sortOrder: 1,
      isActive: true,
      save: jest.fn().mockResolvedValue({
        toObject: jest.fn().mockReturnValue({
          slug: "royal-wedding",
          name: { en: "Royal Wedding", km: "មង្គលការប្រពៃណី" },
          description: { en: "", km: "" },
          icon: "heart",
          sortOrder: 1,
          isActive: false,
        }),
      }),
    };

    mockCategoryModel.findOne
      .mockReturnValueOnce({ exec: jest.fn().mockResolvedValue(existingDoc) })
      .mockReturnValueOnce(createFindChain(null));

    const updated = await service.update("wedding", {
      slug: "royal-wedding",
      name: { en: "Royal Wedding", km: "មង្គលការប្រពៃណី" },
      isActive: false,
    });

    expect(existingDoc.save).toHaveBeenCalledTimes(1);
    expect(updated.slug).toBe("royal-wedding");
    expect(updated.isActive).toBe(false);
  });

  it("toggles status, reorders categories, and deletes a category", async () => {
    mockCategoryModel.findOneAndUpdate.mockReturnValueOnce(
      createFindChain({ ...sampleWedding, isActive: false })
    );
    const toggled = await service.updateStatus("wedding", false);
    expect(toggled.isActive).toBe(false);

    mockCategoryModel.bulkWrite.mockResolvedValueOnce({ modifiedCount: 2 });
    const ids = [new Types.ObjectId().toHexString(), new Types.ObjectId().toHexString()];
    const reordered = await service.reorder(ids);
    expect(reordered).toEqual({ updatedCount: 2 });

    mockCategoryModel.findOneAndDelete.mockReturnValueOnce(createFindChain(sampleWedding));
    const deleted = await service.remove("wedding");
    expect(deleted).toEqual({ deleted: true, slug: "wedding" });
  });
});
