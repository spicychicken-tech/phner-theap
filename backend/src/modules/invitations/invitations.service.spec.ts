import { BadRequestException } from "@nestjs/common";
import type { TemplatesService } from "../templates/templates.service";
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

describe("Invitation creation", () => {
  const service = new InvitationsService({
    published: jest.fn().mockResolvedValue([{ id: input.templateId }]),
  } as unknown as TemplatesService);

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
