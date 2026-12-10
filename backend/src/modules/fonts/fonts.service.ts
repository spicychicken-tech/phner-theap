import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { FilterQuery, isObjectIdOrHexString, Model } from "mongoose";
import { BrowseFontsDto, FontSort } from "./dto/browse-fonts.dto";
import { CreateFontDto } from "./dto/create-font.dto";
import { FontSelectionDto } from "./dto/font-selection.dto";
import { QueryFontDto } from "./dto/query-font.dto";
import { UpdateFontDto } from "./dto/update-font.dto";
import { GoogleFontsService } from "./google-fonts.service";
import { GoogleFont } from "./interfaces/google-font.interfaces";
import { Font, FontDocument } from "./schemas/font.schema";
import { TypographyService } from "./typography.service";

@Injectable()
export class FontsService {
  constructor(
    @InjectModel(Font.name) private readonly fontModel: Model<FontDocument>,
    private readonly google: GoogleFontsService,
    private readonly typography: TypographyService
  ) {}

  async getCatalog(query: BrowseFontsDto, legacy = false) {
    const { page = 1, limit = 20 } = query;
    const catalog = await this.google.getCatalog(query.sort);
    const search = query.search?.trim().toLowerCase();
    const filtered = catalog.filter(
      (font) =>
        (!search || font.family.toLowerCase().includes(search)) &&
        (!query.category || font.category === query.category) &&
        (!query.subset || font.subsets.includes(query.subset))
    );
    const pageFonts = filtered.slice((page - 1) * limit, page * limit);
    const pagination = {
      page,
      limit,
      total: filtered.length,
      totalPages: Math.ceil(filtered.length / limit),
    };
    if (!legacy) {
      return { data: pageFonts.map(catalogSummary), meta: pagination };
    }

    const installed = await this.fontModel
      .find({ family: { $in: pageFonts.map(({ family }) => family) } })
      .select("family isActive")
      .lean()
      .exec();
    const installedByFamily = new Map(installed.map(({ family, isActive }) => [family, isActive]));
    return {
      data: pageFonts.map((font) => ({
        ...font,
        weights: fontWeights(font.variants),
        isAdded: installedByFamily.has(font.family),
        isActive: installedByFamily.get(font.family) ?? false,
      })),
      pagination,
    };
  }

  async getCatalogFont(family: string) {
    if (!family.trim() || family.length > 150) throw new BadRequestException("Invalid font family");
    const font = await this.google.findByFamily(family);
    const files = Object.fromEntries(
      Object.entries(font.files).flatMap(([variant, value]) => {
        if (!URL.canParse(value)) return [];
        const url = new URL(value);
        if (
          url.hostname !== "fonts.gstatic.com" ||
          url.username ||
          url.password ||
          url.port ||
          !["http:", "https:"].includes(url.protocol)
        )
          return [];
        url.protocol = "https:";
        return [[variant, url.href]];
      })
    );
    return {
      ...catalogSummary(font),
      version: font.version,
      lastModified: font.lastModified,
      files,
    };
  }

  async refreshCatalog(sort: FontSort) {
    const catalog = await this.google.getCatalog(sort, true);
    return { sort, total: catalog.length };
  }

  async create(dto: CreateFontDto) {
    const font = await this.google.findByFamily(dto.family);
    const selection = validateSelection(font, dto);
    try {
      const installed = await this.fontModel.create({
        family: font.family,
        displayName: font.family,
        category: font.category,
        ...selection,
      });
      return installedView(installed.toObject(), null);
    } catch (error) {
      if ((error as { code?: number }).code === 11000) {
        throw new ConflictException("This font has already been added");
      }
      throw error;
    }
  }

  async findAll(query: QueryFontDto) {
    const filter: FilterQuery<FontDocument> = {};
    if (query.search) {
      const escaped = query.search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const search = { $regex: escaped, $options: "i" };
      filter.$or = [{ family: search }, { displayName: search }];
    }
    if (query.category) filter.category = query.category;
    if (query.subset) filter.subsets = query.subset;
    if (query.status === "active" || query.status === "hidden") {
      filter.isActive = query.status === "active";
    }

    const { page = 1, limit = 20 } = query;
    const [fonts, total, defaultId] = await Promise.all([
      this.fontModel
        .find(filter)
        .sort({ sortOrder: 1, family: 1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean()
        .exec(),
      this.fontModel.countDocuments(filter),
      this.typography.defaultId(),
    ]);
    return {
      data: fonts.map((font) => installedView(font, defaultId)),
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    };
  }

  async findOne(id: string) {
    const [font, defaultId] = await Promise.all([
      this.requireFont(id),
      this.typography.defaultId(),
    ]);
    return installedView(font, defaultId);
  }

  async update(id: string, dto: UpdateFontDto) {
    const current = await this.requireFont(id);
    const { weights, variants, subsets, displayName, sortOrder } = dto;
    const changes: Partial<Font> = {};
    const filter: FilterQuery<FontDocument> = { _id: id };

    if (displayName !== undefined) changes.displayName = displayName;
    if (sortOrder !== undefined) changes.sortOrder = sortOrder;
    if (weights !== undefined || variants !== undefined || subsets !== undefined) {
      const googleFont = await this.google.findByFamily(current.family);
      const selection = validateSelection(googleFont, {
        weights:
          weights ??
          (variants === undefined ? (current.weights ?? fontWeights(current.variants)) : undefined),
        variants: variants ?? (weights === undefined ? current.variants : undefined),
        subsets: subsets ?? current.subsets,
      });
      Object.assign(changes, selection);
      filter.weights = current.weights ?? { $exists: false };
      filter.variants = current.variants;
      filter.subsets = current.subsets;
    }
    if (!Object.keys(changes).length) throw new BadRequestException("No font settings supplied");

    const font = await this.fontModel
      .findOneAndUpdate(
        filter,
        { $set: changes },
        {
          new: true,
          runValidators: true,
        }
      )
      .lean()
      .exec();
    if (!font) {
      await this.requireFont(id);
      throw new ConflictException("Font configuration changed. Reload it and retry");
    }
    return installedView(font, await this.typography.defaultId());
  }

  async updateStatus(id: string, isActive: boolean) {
    validateId(id);
    const font = isActive
      ? await this.fontModel
          .findByIdAndUpdate(id, { $set: { isActive: true } }, { new: true })
          .exec()
      : await this.typography.deactivate(id);
    if (!font) throw new NotFoundException("Font not found");
    return installedView(font.toObject(), await this.typography.defaultId());
  }

  async setDefault(id: string) {
    validateId(id);
    const font = await this.typography.setDefault(id);
    return installedView(font.toObject(), font._id.toString());
  }

  delete(id: string) {
    validateId(id);
    return this.typography.delete(id);
  }

  async getActiveConfiguration() {
    const [fonts, defaultId, assignments] = await Promise.all([
      this.fontModel
        .find({ isActive: true })
        .sort({ sortOrder: 1, family: 1 })
        .select("family category weights variants subsets")
        .lean()
        .exec(),
      this.typography.defaultId(),
      this.typography.listAssignments(),
    ]);
    const byId = new Map(fonts.map((font) => [font._id.toString(), font.family]));
    return {
      defaultFont: defaultId ? (byId.get(defaultId) ?? null) : null,
      fonts: fonts.map(({ _id, family, category, weights, variants, subsets }) => ({
        family,
        category,
        weights: weights ?? fontWeights(variants),
        variants,
        subsets,
        isDefault: _id.toString() === defaultId,
      })),
      assignments: assignments.flatMap(({ role, fontId }) => {
        const family = byId.get(fontId);
        return family ? [{ role, family }] : [];
      }),
    };
  }

  private async requireFont(id: string) {
    validateId(id);
    const font = await this.fontModel.findById(id).lean().exec();
    if (!font) throw new NotFoundException("Font not found");
    return font;
  }
}

function validateId(id: string) {
  if (!isObjectIdOrHexString(id)) throw new BadRequestException("Invalid font ID");
}

function variantWeight(variant: string) {
  return variant === "regular" || variant === "italic" ? 400 : Number.parseInt(variant, 10);
}

function fontWeights(variants: string[]) {
  return [...new Set(variants.map(variantWeight).filter(Number.isFinite))].sort((a, b) => a - b);
}

function catalogSummary({ family, category, variants, subsets }: GoogleFont) {
  return { family, category, variants, subsets, weights: fontWeights(variants) };
}

function installedView<
  T extends Pick<Font, "variants" | "weights"> & { _id: { toString(): string } },
>(font: T, defaultId: string | null) {
  return {
    ...font,
    weights: font.weights ?? fontWeights(font.variants),
    isDefault: font._id.toString() === defaultId,
  };
}

function validateSelection(font: GoogleFont, selection: FontSelectionDto) {
  const availableWeights = fontWeights(font.variants);
  const weights =
    selection.weights ?? (selection.variants ? fontWeights(selection.variants) : availableWeights);
  const variants =
    selection.variants ??
    font.variants.filter((variant) => weights.includes(variantWeight(variant)));
  const subsets = selection.subsets ?? font.subsets;

  if (weights.some((weight) => !availableWeights.includes(weight))) {
    throw new BadRequestException("Unsupported font weight");
  }
  if (variants.some((variant) => !font.variants.includes(variant))) {
    throw new BadRequestException("Unsupported font variant");
  }
  if (subsets.some((subset) => !font.subsets.includes(subset))) {
    throw new BadRequestException("Unsupported font subset");
  }
  return { weights, variants, subsets };
}
