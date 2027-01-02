import { BadRequestException } from "@nestjs/common";
import sharp from "sharp";
import { prepareFile } from "./prepare-file";

describe("PT-028 invitation files", () => {
  it.each(["png", "jpeg", "webp"] as const)("re-encodes and bounds %s photos", async (format) => {
    const buffer = await sharp({
      create: { width: 2000, height: 1000, channels: 3, background: "blue" },
    })
      .toFormat(format)
      .withMetadata()
      .toBuffer();
    const result = await prepareFile({ buffer, mimetype: "image/" + format });
    const info = await sharp(result.data).metadata();
    expect(info).toMatchObject({ width: 1600, height: 800, format: "webp" });
    expect(info.exif).toBeUndefined();
  });

  it("rejects empty, binary text, unsupported and mislabelled files", async () => {
    const buffer = await sharp({ create: { width: 2, height: 2, channels: 3, background: "blue" } })
      .png()
      .toBuffer();
    for (const file of [
      undefined,
      { buffer: Buffer.alloc(0), mimetype: "text/plain" },
      { buffer, mimetype: "text/plain" },
      { buffer, mimetype: "image/jpeg" },
      { buffer: Buffer.from("<svg/>"), mimetype: "image/svg+xml" },
      { buffer: Buffer.from("%PDF-1.7"), mimetype: "application/pdf" },
    ]) {
      await expect(prepareFile(file)).rejects.toBeInstanceOf(BadRequestException);
    }
  });
});
