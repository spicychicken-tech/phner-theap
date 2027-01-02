import { Types } from "mongoose";
import { TemplatesService } from "../templates/templates.service";
import { InvitationsService } from "./invitations.service";
import { InvitationDraftsService } from "./invitation-drafts.service";

function setup(id: string, designRevision?: unknown) {
  const record = { id, categoryId: "1", revision: 9, designRevision };
  const templates = new TemplatesService(
    { find: () => ({ sort: () => ({ lean: () => [record] }) }) } as never,
    { find: () => ({ select: () => ({ lean: () => [{ _id: "1" }] }) }) } as never
  );
  const create = jest
    .fn<Promise<unknown>, [{ templateSnapshot: unknown }]>()
    .mockResolvedValue({ _id: new Types.ObjectId(), status: "draft" });
  const drafts = new InvitationDraftsService(
    { create } as never,
    new InvitationsService(templates)
  );
  const save = () =>
    drafts.create(new Types.ObjectId().toHexString(), {
      templateId: id,
      title: "Wedding",
      event: {
        eventName: "Wedding",
        eventDate: `${new Date().getUTCFullYear() + 1}-01-01`,
        startTime: "12:00",
        venueName: "Hall",
      },
    });
  return { save, create };
}

it("pins the bundled design independently from the admin revision", async () => {
  const { save, create } = setup("crimson-courtyard", 1);
  await save();
  expect(create.mock.calls[0][0].templateSnapshot).toMatchObject({
    id: "crimson-courtyard",
    revision: 9,
    designRevision: 1,
  });
});

it("keeps legacy Royal Lotus snapshots unversioned", async () => {
  const { save, create } = setup("royal");
  await save();
  expect(create.mock.calls[0][0].templateSnapshot).not.toHaveProperty("designRevision");
});

it.each([
  ["royal", 2],
  ["royal", null],
  ["royal", "1"],
  ["lotus", 1],
] as const)("rejects unsupported %s revision %s before persistence", async (id, revision) => {
  const { save, create } = setup(id, revision);
  await expect(save()).rejects.toThrow("Template unavailable");
  expect(create).not.toHaveBeenCalled();
});
