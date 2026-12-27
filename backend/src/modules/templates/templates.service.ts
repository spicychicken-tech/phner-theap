import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";
import { Category } from "../../database/schemas/category.schema";
import { TemplateDto, EditTemplateDto } from "./template.dto";
import { importBuiltIns, supportsDesign } from "./built-ins";
import { CatalogTemplate } from "./template.schema";

@Injectable()
export class TemplatesService {
  constructor(
    @InjectModel(CatalogTemplate.name) private readonly templates: Model<CatalogTemplate>,
    @InjectModel(Category.name) private readonly categories: Model<Category>
  ) {}

  installBuiltIns() {
    return importBuiltIns(this.categories, this.templates);
  }

  list() {
    return this.templates
      .find({ status: { $ne: "deleted" } })
      .sort({ updatedAt: -1 })
      .lean()
      .exec();
  }

  async published(id?: string, includeDesign = false) {
    const categories = await this.categories.find({ isActive: true }).select("slug name").lean();
    const active = new Map(categories.map((category) => [category._id.toString(), category]));
    const records = await this.templates
      .find({
        status: "active",
        categoryId: { $in: [...active.keys()] },
        ...(id === undefined ? {} : { id }),
      })
      .sort({ updatedAt: -1 })
      .lean();
    return records
      .filter((item) => supportsDesign(item.id, item.designRevision))
      .map(
        ({
          id,
          name,
          categoryId,
          style,
          previewImage,
          priceCents,
          revision,
          designRevision,
          design,
        }) => {
          const category = active.get(categoryId)!;
          return {
            id,
            name,
            ceremony: category.name,
            occasion: category.slug,
            style,
            previewImage,
            priceCents,
            revision,
            ...(designRevision !== undefined && { designRevision }),
            ...(includeDesign && id && design ? { design } : {}),
          };
        }
      );
  }

  private async checkCategory(dto: TemplateDto) {
    if (
      !(await this.categories.exists({
        _id: dto.categoryId,
        ...(dto.status === "active" ? { isActive: true } : {}),
      }))
    ) {
      throw new BadRequestException("Select an available category");
    }
  }

  async create(dto: TemplateDto) {
    await this.checkCategory(dto);
    return this.templates.create(dto);
  }

  async update(id: string, dto: EditTemplateDto) {
    await this.checkCategory(dto);
    const { revision, ...fields } = dto;
    const saved = await this.templates.findOneAndUpdate(
      { id, revision, status: { $ne: "deleted" } },
      { $set: fields, $inc: { revision: 1 } },
      { new: true }
    );
    if (!saved) throw new ConflictException("Template changed. Refresh the catalog and try again.");
    return saved;
  }

  async remove(id: string, revision: number) {
    const result = await this.templates.updateOne(
      { id, revision, status: { $ne: "deleted" } },
      { $set: { status: "deleted" }, $inc: { revision: 1 } }
    );
    if (!result.modifiedCount)
      throw new ConflictException("Template changed. Refresh the catalog and try again.");
    return { deleted: true };
  }

  async findPublished(id: string) {
    const [template] = await this.published(id);
    if (!template) throw new NotFoundException("Template unavailable");
    return template;
  }
}
