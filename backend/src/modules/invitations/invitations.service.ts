import { BadRequestException, Injectable } from "@nestjs/common";
import { TemplatesService } from "../templates/templates.service";
import { CreateInvitationDto } from "./dto/create-invitation.dto";

@Injectable()
export class InvitationsService {
  constructor(private readonly templates: TemplatesService) {}

  creationOptions() {
    return this.templates.published();
  }

  validateEventWindow(event: { startTime: string; endTime?: string }) {
    if (event.endTime && event.endTime <= event.startTime) {
      throw new BadRequestException("End time must be after start time");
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
