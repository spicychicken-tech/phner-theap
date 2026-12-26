import { ConnectionStates, type Connection } from "mongoose";
import { DatabaseModule } from "./database.module";

describe("DatabaseModule", () => {
  function createModule(
    indexes: Array<{ name: string; key: Record<string, number>; unique?: boolean }>,
    collectionExists = true
  ) {
    const invitations = {
      indexes: jest.fn().mockResolvedValue(indexes),
      dropIndex: jest.fn().mockResolvedValue("publicId_1"),
    };
    const database = {
      admin: () => ({ command: jest.fn().mockResolvedValue({ ok: 1 }) }),
      listCollections: jest.fn(() => ({
        hasNext: jest.fn().mockResolvedValue(collectionExists),
      })),
      collection: jest.fn(() => invitations),
    };
    const connection = {
      readyState: ConnectionStates.connected,
      db: database,
      name: "test",
    } as unknown as Connection;
    return { service: new DatabaseModule(connection), database, invitations };
  }

  it("removes only the obsolete unique publicId index", async () => {
    const { service, invitations } = createModule([
      { name: "_id_", key: { _id: 1 }, unique: true },
      { name: "publicId_1", key: { publicId: 1 }, unique: true },
      { name: "hostId_1", key: { hostId: 1 } },
    ]);

    await service.onModuleInit();

    expect(invitations.dropIndex).toHaveBeenCalledTimes(1);
    expect(invitations.dropIndex).toHaveBeenCalledWith("publicId_1");
  });

  it("does not inspect indexes if the invitations collection does not exist", async () => {
    const { service, invitations } = createModule([], false);

    await service.onModuleInit();

    expect(invitations.indexes).not.toHaveBeenCalled();
    expect(invitations.dropIndex).not.toHaveBeenCalled();
  });
});
