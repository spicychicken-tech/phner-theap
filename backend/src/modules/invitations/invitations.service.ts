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
    for (const item of [event, ...(event.activities ?? [])]) {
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
