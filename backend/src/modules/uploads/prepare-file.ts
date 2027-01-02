import { BadRequestException, PayloadTooLargeException } from "@nestjs/common";
import { isUtf8 } from "node:buffer";
import sharp from "sharp";

export const fileLimit = 5 * 1024 * 1024;
export type Upload = { buffer: Buffer; mimetype: string };

export async function prepareFile(file: Upload | undefined) {
  if (file && file.buffer.length > fileLimit) throw new PayloadTooLargeException();
  if (!file?.buffer.length) {
    throw new BadRequestException("Choose a non-empty file up to 5 MiB");
  }
  const { buffer, mimetype } = file;
  if (mimetype === "text/plain" && isUtf8(buffer) && !buffer.includes(0)) {
    return { data: buffer, mimeType: mimetype };
  }
  // Documents are always downloads. Never inline an uploaded PDF or text file.
  if (
    mimetype === "application/pdf" &&
    /^%PDF-(?:1\.[0-7]|2\.0)[\r\n]/.test(buffer.subarray(0, 12).toString("latin1")) &&
    /startxref\s+\d+\s+%%EOF\s*$/.test(buffer.subarray(-1024).toString("latin1"))
  ) {
    return { data: buffer, mimeType: mimetype };
  }
  if (["image/png", "image/jpeg", "image/webp"].includes(mimetype)) {
    try {
      const image = sharp(buffer, { limitInputPixels: 40000000, failOn: "warning" });
      const { format, pages } = await image.metadata();
      if (mimetype === "image/" + format && (pages ?? 1) === 1) {
        const data = await image
          .rotate()
          .resize(1600, 1600, {
            fit: "inside",
            withoutEnlargement: true,
          })
          .webp({ quality: 85 })
          .toBuffer();
        if (data.length <= fileLimit) return { data, mimeType: "image/webp" };
      }
    } catch {
      throw new BadRequestException("Invalid or oversized image");
    }
  }
  throw new BadRequestException("Choose a valid JPEG, PNG, WebP, PDF or UTF-8 text file");
}
