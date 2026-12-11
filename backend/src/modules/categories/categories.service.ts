import {
  BadRequestException,
  ConflictException,
  Injectable,
  Logger,
  NotFoundException,
  OnModuleInit,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { InjectModel } from "@nestjs/mongoose";
import { FilterQuery, Model, Types } from "mongoose";
import { Category, CategoryDocument } from "../../database/schemas/category.schema";
import { DEFAULT_CATEGORIES } from "../../database/seeds/categories.seed";
import { CreateCategoryDto } from "./dto/create-category.dto";
import { QueryCategoriesDto } from "./dto/query-categories.dto";
import { UpdateCategoryDto } from "./dto/update-category.dto";

export interface CategoriesListResponse {
  data: Category[];
  meta: {
    total: number;
    totalAll: number;
    activeCount: number;
    hiddenCount: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

function escapeRegex(input: string): string {
  return input.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function slugifyCategoryName(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

function buildIdOrSlugFilter(idOrSlug: string): FilterQuery<CategoryDocument> {
  const normalized = idOrSlug.trim();
  return Types.ObjectId.isValid(normalized)
    ? { $or: [{ _id: new Types.ObjectId(normalized) }, { slug: normalized.toLowerCase() }] }
    : { slug: normalized.toLowerCase() };
}

@Injectable()
export class CategoriesService implements OnModuleInit {
  private readonly logger = new Logger(CategoriesService.name);

  constructor(
    @InjectModel(Category.name)
    private readonly categoryModel: Model<CategoryDocument>,
    private readonly configService: ConfigService
  ) {}

  async onModuleInit(): Promise<void> {
    const nodeEnv = this.configService.get<string>("NODE_ENV", "development");
    if (nodeEnv === "test") {
      return;
    }

    try {
      const existingCount = await this.categoryModel.countDocuments().exec();
      if (existingCount === 0) {
        const result = await this.seedDefaults();
        this.logger.log(
          `Seeded ${result.insertedCount} default categories into MongoDB (total: ${result.totalCount})`
        );
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      this.logger.warn(`Skipped automatic categories seed on startup: ${message}`);
    }
  }

  async seedDefaults(): Promise<{ insertedCount: number; totalCount: number }> {
    const operations = DEFAULT_CATEGORIES.map((category) => ({
      updateOne: {
        filter: { slug: category.slug },
        update: { $setOnInsert: category },
        upsert: true,
      },
    }));

    const writeResult = await this.categoryModel.bulkWrite(operations, {
      ordered: false,
    });
    const totalCount = await this.categoryModel.countDocuments().exec();

    return {
      insertedCount: writeResult.upsertedCount,
      totalCount,
    };
  }

  async findAllForAdmin(query: QueryCategoriesDto): Promise<CategoriesListResponse> {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const status = query.status ?? "all";
    const search = query.search?.trim();

    const filter: FilterQuery<CategoryDocument> = {};

    if (status === "active") {
      filter.isActive = true;
    } else if (status === "hidden") {
      filter.isActive = false;
    }

    if (search) {
      const safePattern = new RegExp(escapeRegex(search), "i");
      filter.$or = [
        { "name.en": safePattern },
        { "name.km": safePattern },
        { slug: safePattern },
        { "description.en": safePattern },
        { "description.km": safePattern },
      ];
    }

    const skip = (page - 1) * limit;

    const [data, total, activeCount, hiddenCount] = await Promise.all([
      this.categoryModel
        .find(filter)
        .sort({ sortOrder: 1, createdAt: 1 })
        .skip(skip)
        .limit(limit)
        .lean<Category[]>()
        .exec(),
      this.categoryModel.countDocuments(filter).exec(),
      this.categoryModel.countDocuments({ isActive: true }).exec(),
      this.categoryModel.countDocuments({ isActive: false }).exec(),
    ]);

    const totalAll = activeCount + hiddenCount;
    const totalPages = Math.max(1, Math.ceil(total / limit));

    return {
      data,
      meta: {
        total,
        totalAll,
        activeCount,
        hiddenCount,
        page,
        limit,
        totalPages,
      },
    };
  }

  async findOneForAdmin(idOrSlug: string): Promise<Category> {
    const category = await this.categoryModel
      .findOne(buildIdOrSlugFilter(idOrSlug))
      .lean<Category>()
      .exec();

    if (!category) {
      throw new NotFoundException(`Category "${idOrSlug.trim()}" not found`);
    }

    return category;
  }

  async findPublicActive(): Promise<{ data: Category[] }> {
    const data = await this.categoryModel
      .find({ isActive: true })
      .sort({ sortOrder: 1, createdAt: 1 })
      .lean<Category[]>()
      .exec();

    return { data };
  }

  async create(dto: CreateCategoryDto): Promise<Category> {
    const resolvedSlug = dto.slug
      ? dto.slug.trim().toLowerCase()
      : slugifyCategoryName(dto.name.en);

    if (!resolvedSlug) {
      throw new BadRequestException("A valid slug or English name is required to generate a slug");
    }

    const existing = await this.categoryModel.findOne({ slug: resolvedSlug }).lean().exec();
    if (existing) {
      throw new ConflictException(`Category with slug "${resolvedSlug}" already exists`);
    }

    let sortOrder = dto.sortOrder;
    if (sortOrder === undefined) {
      const highest = await this.categoryModel
        .findOne()
        .sort({ sortOrder: -1 })
        .select({ sortOrder: 1 })
        .lean<{ sortOrder?: number }>()
        .exec();
      sortOrder = (highest?.sortOrder ?? 0) + 1;
    }

    const created = await this.categoryModel.create({
      slug: resolvedSlug,
      name: {
        en: dto.name.en.trim(),
        km: dto.name.km.trim(),
      },
      description: {
        en: dto.description?.en?.trim() ?? "",
        km: dto.description?.km?.trim() ?? "",
      },
      icon: dto.icon?.trim() || "sparkles",
      sortOrder,
      isActive: dto.isActive ?? true,
    });

    return created.toObject();
  }

  async update(idOrSlug: string, dto: UpdateCategoryDto): Promise<Category> {
    const current = await this.categoryModel.findOne(buildIdOrSlugFilter(idOrSlug)).exec();

    if (!current) {
      throw new NotFoundException(`Category "${idOrSlug.trim()}" not found`);
    }

    if (dto.slug !== undefined) {
      const nextSlug = dto.slug.trim().toLowerCase();
      if (nextSlug !== current.slug) {
        const duplicate = await this.categoryModel
          .findOne({ slug: nextSlug, _id: { $ne: current._id } })
          .lean()
          .exec();
        if (duplicate) {
          throw new ConflictException(`Category with slug "${nextSlug}" already exists`);
        }
        current.slug = nextSlug;
      }
    }

    if (dto.name !== undefined) {
      current.name = {
        en: dto.name.en.trim(),
        km: dto.name.km.trim(),
      };
    }

    if (dto.description !== undefined) {
      current.description = {
        en: dto.description.en?.trim() ?? current.description.en ?? "",
        km: dto.description.km?.trim() ?? current.description.km ?? "",
      };
    }

    if (dto.icon !== undefined) {
      current.icon = dto.icon.trim() || "sparkles";
    }

    if (dto.sortOrder !== undefined) {
      current.sortOrder = dto.sortOrder;
    }

    if (dto.isActive !== undefined) {
      current.isActive = dto.isActive;
    }

    const saved = await current.save();
    return saved.toObject();
  }

  async updateStatus(idOrSlug: string, isActive: boolean): Promise<Category> {
    const updated = await this.categoryModel
      .findOneAndUpdate(buildIdOrSlugFilter(idOrSlug), { $set: { isActive } }, { new: true })
      .lean<Category>()
      .exec();

    if (!updated) {
      throw new NotFoundException(`Category "${idOrSlug.trim()}" not found`);
    }

    return updated;
  }

  async reorder(orderedIds: string[]): Promise<{ updatedCount: number }> {
    const operations = orderedIds.map((id, index) => ({
      updateOne: {
        filter: { _id: new Types.ObjectId(id) },
        update: { $set: { sortOrder: index + 1 } },
      },
    }));

    const result = await this.categoryModel.bulkWrite(operations, { ordered: false });
    return { updatedCount: result.modifiedCount };
  }

  async remove(idOrSlug: string): Promise<{ deleted: true; slug: string }> {
    const deleted = await this.categoryModel
      .findOneAndDelete(buildIdOrSlugFilter(idOrSlug))
      .lean<Category>()
      .exec();

    if (!deleted) {
      throw new NotFoundException(`Category "${idOrSlug.trim()}" not found`);
    }

    return { deleted: true, slug: deleted.slug };
  }
}
