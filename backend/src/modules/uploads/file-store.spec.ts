import { ConfigService } from "@nestjs/config";
import { ServiceUnavailableException } from "@nestjs/common";
import type { Connection } from "mongoose";
import { FileStore } from "./file-store";

const mockSend = jest.fn();
jest.mock("@aws-sdk/client-s3", () => ({
  ...jest.requireActual<typeof import("@aws-sdk/client-s3")>("@aws-sdk/client-s3"),
  S3Client: jest.fn(() => ({ send: mockSend })),
}));

describe("PT-028 production storage", () => {
  it("fails closed without a production bucket", async () => {
    const config = new ConfigService({ NODE_ENV: "production", INVITATION_FILES_BUCKET: "" });
    const store = new FileStore({} as Connection, config);
    await expect(store.put("id", Buffer.from("test"))).rejects.toThrow(ServiceUnavailableException);
  });

  it("stores, reads and deletes a private object using only the generated key", async () => {
    const config = new ConfigService({
      NODE_ENV: "production",
      INVITATION_FILES_BUCKET: "example",
    });
    const store = new FileStore({} as Connection, config);
    const bytes = Buffer.from("programme");
    const object = { Bucket: "example", Key: "invitation-files/test-id" };
    mockSend
      .mockResolvedValueOnce({})
      .mockResolvedValueOnce({
        Body: { transformToByteArray: () => Promise.resolve(bytes) },
      })
      .mockResolvedValueOnce({});
    await store.put("test-id", bytes);
    expect(await store.read("test-id")).toEqual(bytes);
    await store.remove("test-id");
    expect(mockSend).toHaveBeenNthCalledWith(
      1,
      expect.objectContaining({ input: { ...object, Body: bytes } })
    );
    expect(mockSend).toHaveBeenNthCalledWith(2, expect.objectContaining({ input: object }));
    expect(mockSend).toHaveBeenNthCalledWith(3, expect.objectContaining({ input: object }));
  });
});
