import { BadRequestException, NotFoundException } from "@nestjs/common";
import { Types } from "mongoose";
import type { TemplatesService } from "../templates/templates.service";
import { InvitationDraftsService } from "./invitation-drafts.service";
import { InvitationsService } from "./invitations.service";

const input = {
  templateId: "tpl-rose-confetti",
  title: "Dara’s Birthday",
  event: {
    eventName: "ពិធីខួបកំណើត",
    eventDate: "2028-02-29",
    startTime: "17:00",
    venueName: "Phnom Penh",
  },
};

const sampleDesign = {
  paletteId: "ivory-and-gold",
  colors: {
    background: "#FBF7EE",
    main: "#C9A24B",
    accent: "#7A5C1E",
    text: "#2B2418",
    ornament: "#E8D9A8",
  },
  layers: [
    {
      id: "layer-title",
      text: "Dara’s Birthday",
      x: 50,
      y: 35,
      width: 80,
      fontFamily: "Playfair Display",
      fontSize: 28,
      fontWeight: 700 as const,
      color: "#2B2418",
      align: "center" as const,
      letterSpacing: 0,
    },
  ],
};

describe("Invitation creation", () => {
  const service = new InvitationsService({
    published: jest.fn().mockResolvedValue([{ id: input.templateId }]),
  } as unknown as TemplatesService);

  it("rejects yesterday for events and activities but accepts the local calendar day", () => {
    jest.useFakeTimers().setSystemTime(new Date("2027-01-01T17:05:00Z"));
    try {
      const today = { ...input.event, eventDate: "2027-01-02" };
      const yesterday = { ...input.event, eventDate: "2027-01-01" };
      expect(() => service.validateEventWindow(today)).not.toThrow();
      expect(() => service.validateEventWindow(yesterday)).toThrow(BadRequestException);
      expect(() =>
        service.validateEventWindow({ ...yesterday, timeZone: "America/New_York" })
      ).not.toThrow();
      expect(() =>
        service.validateEventWindow({
          ...today,
          timeZone: "Asia/Phnom_Penh",
          activities: [{ ...yesterday, id: "reception" }],
        })
      ).toThrow(BadRequestException);
    } finally {
      jest.useRealTimers();
    }
  });

  it("returns checked details without generating an invitation ID", async () => {
    await expect(service.validate(input)).resolves.toEqual({ valid: true, data: input });
  });

  it.each(["16:59", "17:00"])("rejects end time %s", async (endTime) => {
    await expect(
      service.validate({ ...input, event: { ...input.event, endTime } })
    ).rejects.toThrow(BadRequestException);
  });

  it("rejects a template removed from the published catalog", async () => {
    const production = new InvitationsService({
      published: jest.fn().mockResolvedValue([]),
    } as unknown as TemplatesService);
    await expect(production.creationOptions()).resolves.toEqual([]);
    await expect(production.validate(input)).rejects.toThrow(BadRequestException);
  });
});

describe("InvitationDraftsService (PT-026 editor design)", () => {
  const hostId = new Types.ObjectId().toHexString();
  const invId = new Types.ObjectId();

  function createService(doc: unknown) {
    const model = {
      findOne: jest.fn().mockReturnValue({
        select: () => ({
          lean: () => ({
            exec: jest.fn().mockResolvedValue(doc),
          }),
        }),
      }),
      findOneAndUpdate: jest.fn().mockReturnValue({
        select: () => ({
          lean: () => ({
            exec: jest.fn().mockResolvedValue(doc),
          }),
        }),
      }),
    };
    const creation = new InvitationsService({
      published: jest.fn().mockResolvedValue([{ id: input.templateId }]),
    } as unknown as TemplatesService);
    return {
      service: new InvitationDraftsService(model as never, creation),
      model,
    };
  }

  it("returns a single invitation owned by the host", async () => {
    const { service } = createService({
      _id: invId,
      templateId: input.templateId,
      title: input.title,
      status: "draft",
      event: input.event,
      design: sampleDesign,
    });

    const result = await service.getById(hostId, invId.toHexString());
    expect(result.id).toBe(invId.toHexString());
    expect(result.design?.paletteId).toBe("ivory-and-gold");
  });

  it("throws NotFoundException for invalid or unowned invitation ID", async () => {
    const { service } = createService(null);
    await expect(service.getById(hostId, "not-an-object-id")).rejects.toThrow(NotFoundException);
    await expect(service.getById(hostId, invId.toHexString())).rejects.toThrow(NotFoundException);
  });

  it("updates and returns the invitation design for the owner", async () => {
    const { service, model } = createService({
      _id: invId,
      templateId: input.templateId,
      title: input.title,
      status: "draft",
      event: input.event,
      design: sampleDesign,
      draftDesign: sampleDesign,
    });

    const updated = await service.updateDesign(hostId, invId.toHexString(), sampleDesign);
    expect(model.findOneAndUpdate).toHaveBeenCalledTimes(1);
    expect(updated.draftDesign).toEqual(sampleDesign);
  });

  it("saves only the private draft and can reset it to the published design", async () => {
    const { service, model } = createService({
      _id: invId,
      templateId: input.templateId,
      title: input.title,
      status: "draft",
      event: input.event,
      design: sampleDesign,
      draftDesign: sampleDesign,
    });

    const saved = await service.updateDesign(hostId, invId.toHexString(), sampleDesign);
    // Save Design must never change publication status or the sharing link.
    expect(model.findOneAndUpdate).toHaveBeenCalledWith(
      expect.objectContaining({ _id: invId }),
      { $set: { draftDesign: sampleDesign } },
      { new: true }
    );
    expect(saved.design).toEqual(sampleDesign);
    expect(saved.draftDesign).toEqual(sampleDesign);

    const reset = await service.resetDesign(hostId, invId.toHexString(), "finalized");
    expect(reset.draftDesign).toEqual(sampleDesign);
    expect(model.findOneAndUpdate).toHaveBeenCalledTimes(2);
  });
});
