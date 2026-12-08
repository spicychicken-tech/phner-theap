import {
  Injectable,
  ConflictException,
  NotFoundException,
  BadRequestException,
} from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model, FilterQuery, isValidObjectId } from "mongoose";

import { Font, FontDocument } from "./schemas/font.schema";
import { GoogleFontsService } from "./google-fonts.service";
import { CreateFontDto } from "./dto/create-font.dto";
import { UpdateFontDto } from "./dto/update-font.dto";
import { QueryFontDto } from "./dto/query-font.dto";

@Injectable()
export class FontsService {
  constructor(
    @InjectModel(Font.name)
    private readonly fontModel: Model<FontDocument>,

    private readonly googleFontsService: GoogleFontsService
  ) {}

  // Browse Google Fonts catalog
  async getCatalog(query: QueryFontDto) {
    const catalog = await this.googleFontsService.getCatalog();

    const managedFonts = await this.fontModel.find().select("family isActive").lean().exec();

    const managedMap = new Map(managedFonts.map((font) => [font.family, font]));

    const filtered = catalog.filter((font) => {
      const matchesSearch =
        !query.search || font.family.toLowerCase().includes(query.search.toLowerCase());

      const matchesCategory = !query.category || font.category === query.category;

      const matchesSubset = !query.subset || font.subsets.includes(query.subset);

      return matchesSearch && matchesCategory && matchesSubset;
    });

    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const start = (page - 1) * limit;

    const data = filtered.slice(start, start + limit).map((font) => ({
      ...font,
      isAdded: managedMap.has(font.family),
      isActive: managedMap.get(font.family)?.isActive ?? false,
    }));

    return {
      data,
      pagination: {
        page,
        limit,
        total: filtered.length,
        totalPages: Math.ceil(filtered.length / limit),
      },
    };
  }

  // Add Google Font
  async create(dto: CreateFontDto) {
    const googleFont = await this.googleFontsService.findByFamily(dto.family);

    const existing = await this.fontModel.findOne({
      family: googleFont.family,
    });

    if (existing) {
      throw new ConflictException("This font has already been added");
    }

    try {
      return await this.fontModel.create({
        family: googleFont.family,
        displayName: googleFont.family,
        category: googleFont.category,
        variants: googleFont.variants,
        subsets: googleFont.subsets,
        files: googleFont.files,
        version: googleFont.version,
        lastModified: googleFont.lastModified,
        source: "google",
        isActive: true,
        sortOrder: 0,
      });
    } catch (error) {
      if ((error as { code?: number }).code === 11000) {
        throw new ConflictException("This font has already been added");
      }

      throw error;
    }
  }

  // List managed fonts
  async findAll(query: QueryFontDto) {
    const filter: FilterQuery<FontDocument> = {};

    if (query.search) {
      const escaped = query.search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

      filter.$or = [
        { family: { $regex: escaped, $options: "i" } },
        { displayName: { $regex: escaped, $options: "i" } },
      ];
    }

    if (query.category) {
      filter.category = query.category;
    }

    if (query.subset) {
      filter.subsets = query.subset;
    }

    if (query.status === "active") {
      filter.isActive = true;
    }

    if (query.status === "hidden") {
      filter.isActive = false;
    }

    const page = query.page ?? 1;
    const limit = query.limit ?? 20;

    const [data, total] = await Promise.all([
      this.fontModel
        .find(filter)
        .sort({ sortOrder: 1, family: 1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean()
        .exec(),

      this.fontModel.countDocuments(filter),
    ]);

    return {
      data,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  // Find a managed font
  async findOne(id: string) {
    this.validateId(id);

    const font = await this.fontModel.findById(id).exec();

    if (!font) {
      throw new NotFoundException("Font not found");
    }

    return font;
  }

  // Update font settings
  async update(id: string, dto: UpdateFontDto) {
    this.validateId(id);

    const font = await this.fontModel.findByIdAndUpdate(
      id,
      { $set: dto },
      { new: true, runValidators: true }
    );

    if (!font) {
      throw new NotFoundException("Font not found");
    }

    return font;
  }

  // Hide or unhide font
  async updateStatus(id: string, isActive: boolean) {
    this.validateId(id);

    const font = await this.fontModel.findByIdAndUpdate(
      id,
      { $set: { isActive } },
      { new: true, runValidators: true }
    );

    if (!font) {
      throw new NotFoundException("Font not found");
    }

    return font;
  }

  private validateId(id: string) {
    if (!isValidObjectId(id)) {
      throw new BadRequestException("Invalid font ID");
    }
  }
}
