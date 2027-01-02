import {
  DeleteObjectCommand,
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { Injectable, NotFoundException, ServiceUnavailableException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { InjectConnection } from "@nestjs/mongoose";
import { Connection, mongo } from "mongoose";

@Injectable()
export class FileStore {
  private readonly bucket?: string;
  private readonly s3?: S3Client;
  private readonly allowLocal: boolean;

  constructor(
    @InjectConnection() private readonly db: Connection,
    config: ConfigService
  ) {
    const mode = config.get<string>("NODE_ENV");
    this.allowLocal = mode === "development" || mode === "test";
    if (mode !== "test") this.bucket = config.get<string>("INVITATION_FILES_BUCKET")?.trim();
    if (this.bucket) this.s3 = new S3Client({});
  }

  private object(id: string) {
    return { Bucket: this.bucket, Key: "invitation-files/" + id };
  }

  // Local development and isolated test databases need no cloud credentials.
  private local() {
    if (!this.allowLocal) {
      throw new ServiceUnavailableException("Invitation file storage is not configured");
    }
    return this.db.collection<{ _id: string; data: mongo.Binary }>("invitation_file_data");
  }

  async put(id: string, data: Buffer) {
    if (this.s3) {
      await this.s3.send(new PutObjectCommand({ ...this.object(id), Body: data }));
    } else {
      await this.local().insertOne({ _id: id, data: new mongo.Binary(data) });
    }
  }

  async read(id: string) {
    if (this.s3) {
      const result = await this.s3.send(new GetObjectCommand(this.object(id)));
      if (!result.Body) throw new NotFoundException();
      return Buffer.from(await result.Body.transformToByteArray());
    }
    const item = await this.local().findOne({ _id: id });
    if (!item) throw new NotFoundException();
    return Buffer.from(item.data.value());
  }

  async remove(id: string) {
    if (this.s3) {
      await this.s3.send(new DeleteObjectCommand(this.object(id)));
    } else {
      await this.local().deleteOne({ _id: id });
    }
  }
}
