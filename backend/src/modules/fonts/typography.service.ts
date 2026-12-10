import {
  ConflictException,
  Injectable,
  NotFoundException,
  ServiceUnavailableException,
} from "@nestjs/common";
import { InjectConnection, InjectModel } from "@nestjs/mongoose";
import { ClientSession, Connection, Model, Types } from "mongoose";
import { FontAssignmentDto } from "./dto/update-font-assignments.dto";
import { FontAssignment } from "./schemas/font-assignment.schema";
import { Font, FontDocument } from "./schemas/font.schema";
import { FONT_SETTINGS_ID, FontSettings } from "./schemas/font-settings.schema";

@Injectable()
export class TypographyService {
  constructor(
    @InjectConnection() private readonly connection: Connection,
    @InjectModel(Font.name) private readonly fonts: Model<FontDocument>,
    @InjectModel(FontAssignment.name) private readonly assignments: Model<FontAssignment>,
    @InjectModel(FontSettings.name) private readonly settings: Model<FontSettings>
  ) {}

  async defaultId() {
    const settings = await this.settings.findById(FONT_SETTINGS_ID).lean().exec();
    return settings?.defaultFontId?.toString() ?? null;
  }

  async listAssignments() {
    const assignments = await this.assignments.find().sort({ role: 1 }).lean().exec();
    return assignments.map(({ role, fontId }) => ({ role, fontId: fontId.toString() }));
  }

  replaceAssignments(input: FontAssignmentDto[]) {
    if (new Set(input.map(({ role }) => role)).size !== input.length) {
      throw new ConflictException("Each typography role can be assigned only once");
    }
    return this.write(async (session) => {
      const ids = [...new Set(input.map(({ fontId }) => fontId.toLowerCase()))];
      const fonts = await this.fonts
        .find({ _id: { $in: ids } })
        .select("isActive")
        .session(session)
        .exec();
      if (fonts.length !== ids.length) {
        throw new NotFoundException("An assigned font does not exist");
      }
      if (fonts.some(({ isActive }) => !isActive)) {
        throw new ConflictException("Only active fonts can be assigned");
      }

      await this.assignments
        .deleteMany({ role: { $nin: input.map(({ role }) => role) } })
        .session(session);
      if (input.length) {
        await this.assignments.bulkWrite(
          input.map(({ role, fontId }) => ({
            updateOne: {
              filter: { role },
              update: { $set: { fontId: new Types.ObjectId(fontId) } },
              upsert: true,
            },
          })),
          { session }
        );
      }
      return [...input]
        .sort((left, right) => left.role.localeCompare(right.role))
        .map(({ role, fontId }) => ({ role, fontId: fontId.toLowerCase() }));
    });
  }

  setDefault(id: string) {
    return this.write(async (session) => {
      const font = await this.requireFont(id, session);
      if (!font.isActive) throw new ConflictException("Only active fonts can be the default");
      await this.settings.updateOne(
        { _id: FONT_SETTINGS_ID },
        { $set: { defaultFontId: font._id } },
        { session }
      );
      return font;
    });
  }

  deactivate(id: string) {
    return this.write(async (session, defaultId) => {
      const font = await this.requireFont(id, session);
      await this.requireUnused(font, defaultId, session);
      font.isActive = false;
      return font.save({ session });
    });
  }

  delete(id: string) {
    return this.write(async (session, defaultId) => {
      const font = await this.requireFont(id, session);
      await this.requireUnused(font, defaultId, session);
      await font.deleteOne({ session });
    });
  }

  private async requireFont(id: string, session: ClientSession) {
    const font = await this.fonts.findById(id).session(session).exec();
    if (!font) throw new NotFoundException("Font not found");
    return font;
  }

  private async requireUnused(
    font: FontDocument,
    defaultId: Types.ObjectId | null,
    session: ClientSession
  ) {
    if (defaultId?.equals(font._id)) {
      throw new ConflictException("Change the default font before deactivating or deleting it");
    }
    if (await this.assignments.exists({ fontId: font._id }).session(session)) {
      throw new ConflictException(
        "Remove the typography assignments before deactivating or deleting this font"
      );
    }
  }

  private async write<T>(
    update: (session: ClientSession, defaultId: Types.ObjectId | null) => Promise<T>
  ): Promise<T> {
    try {
      await this.settings.updateOne(
        { _id: FONT_SETTINGS_ID },
        { $setOnInsert: { defaultFontId: null, revision: 0 } },
        { upsert: true }
      );
    } catch (error) {
      if ((error as { code?: number }).code !== 11000) throw error;
    }
    try {
      return await this.connection.transaction(async (session) => {
        // A shared write serializes operations that change font references or availability.
        const settings = await this.settings
          .findOneAndUpdate(
            { _id: FONT_SETTINGS_ID },
            { $inc: { revision: 1 } },
            { session, new: true }
          )
          .orFail()
          .exec();
        return update(session, settings.defaultFontId);
      });
    } catch (error) {
      if ((error as { code?: number }).code === 20) {
        throw new ServiceUnavailableException("Typography updates require a MongoDB replica set");
      }
      throw error;
    }
  }
}
