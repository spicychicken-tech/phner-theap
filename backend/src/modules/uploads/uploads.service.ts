import { randomUUID } from "node:crypto";
import { ConflictException, Injectable, NotFoundException, StreamableFile } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model, Types } from "mongoose";
import { Invitation, InvitationFile } from "../invitations/invitation.schema";
import { FileStore } from "./file-store";
import { prepareFile, type Upload } from "./prepare-file";

const maxFiles = 8;

@Injectable()
export class UploadsService {
  constructor(
    @InjectModel(Invitation.name) private readonly invitations: Model<Invitation>,
    private readonly store: FileStore
  ) {}

  private owner(hostId: string, id: string) {
    if (!Types.ObjectId.isValid(id)) throw new NotFoundException();
    return {
      _id: new Types.ObjectId(id),
      hostId: new Types.ObjectId(hostId),
      deletedAt: null,
      status: { $in: ["draft", "published"] },
    };
  }

  async list(hostId: string, id: string) {
    const record = await this.invitations
      .findOne(this.owner(hostId, id))
      .select("files")
      .lean()
      .exec();
    if (!record) throw new NotFoundException();
    return record.files ?? [];
  }

  async add(hostId: string, id: string, upload?: Upload) {
    const files = await this.list(hostId, id);
    if (files.length >= maxFiles) throw new ConflictException("File limit reached");
    const { data, mimeType } = await prepareFile(upload);
    const file = { id: randomUUID(), mimeType, sizeBytes: data.length };
    await this.store.put(file.id, data);
    try {
      // Recheck ownership and remaining space atomically after processing.
      const result = await this.invitations.updateOne(
        { ...this.owner(hostId, id), ["files." + (maxFiles - 1)]: { $exists: false } },
        { $push: { files: file } }
      );
      if (!result.modifiedCount) throw new ConflictException("Invitation or file limit changed");
      return file;
    } catch (error) {
      await this.store.remove(file.id);
      throw error;
    }
  }

  async remove(hostId: string, id: string, fileId: string) {
    const result = await this.invitations.updateOne(
      { ...this.owner(hostId, id), "files.id": fileId },
      { $pull: { files: { id: fileId } } }
    );
    if (!result.modifiedCount) throw new NotFoundException();
    await this.store.remove(fileId);
  }

  async hostFile(hostId: string, id: string, fileId: string) {
    return this.download(await this.list(hostId, id), fileId);
  }

  async guestFile(slug: string, fileId: string) {
    const record = await this.invitations
      .findOne({ slug, status: "published", deletedAt: null })
      .select("files")
      .lean()
      .exec();
    return this.download(record?.files ?? [], fileId);
  }

  private async download(files: InvitationFile[], id: string) {
    const file = files.find((item) => item.id === id);
    if (!file) throw new NotFoundException();
    const photo = file.mimeType === "image/webp";
    const extension = file.mimeType === "application/pdf" ? "pdf" : "txt";
    return new StreamableFile(await this.store.read(id), {
      type: photo
        ? "image/webp"
        : extension === "txt"
          ? "text/plain; charset=utf-8"
          : "application/pdf",
      disposition: photo
        ? "inline"
        : 'attachment; filename="invitation-' + id + "." + extension + '"',
    });
  }
}
