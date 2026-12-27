import { BadRequestException, Injectable } from "@nestjs/common";
import { TemplatesService } from "../templates/templates.service";
import type { InvitationEventDto } from "./dto/invitation-event.dto";
import { CreateInvitationDto } from "./dto/create-invitation.dto";

@Injectable()
export class InvitationsService {
  constructor(private readonly templates: TemplatesService) {}

  creationOptions() {
    return this.templates.published();
  }

  validateEventWindow(event: InvitationEventDto) {
    const today = new Intl.DateTimeFormat("sv-SE", {
      timeZone: event.timeZone ?? "Asia/Phnom_Penh",
    }).format(new Date());
    for (const item of [event, ...(event.activities ?? [])]) {
      if (item.eventDate < today) {
        throw new BadRequestException("Choose today or a future date for each event");
      }
      if (item.endTime && item.endTime <= item.startTime) {
        throw new BadRequestException("End time must be after start time");
      }
    }
  }

  async selectedTemplate(input: CreateInvitationDto) {
    const [template] = await this.templates.published(input.templateId, true);
    if (!template) throw new BadRequestException("Template unavailable");
    this.validateEventWindow(input.event);
    return template;
  }

  async validate(input: CreateInvitationDto) {
    await this.selectedTemplate(input);
    return { valid: true, data: input };
  }
}
