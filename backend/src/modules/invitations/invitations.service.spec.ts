import { BadRequestException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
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
  const service = new InvitationsService(new ConfigService({ NODE_ENV: "development" }));

  it("returns checked details without generating an invitation ID", () => {
    expect(service.validate(input)).toEqual({ valid: true, data: input });
  });

  it.each(["16:59", "17:00"])("rejects end time %s", (endTime) => {
    expect(() => service.validate({ ...input, event: { ...input.event, endTime } })).toThrow(
      BadRequestException
    );
  });

  it("does not offer or accept development templates in production", () => {
    const production = new InvitationsService(new ConfigService({ NODE_ENV: "production" }));
    expect(production.creationOptions()).toEqual([]);
    expect(() => production.validate(input)).toThrow(BadRequestException);
  });
});
