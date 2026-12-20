import { BadRequestException, Injectable } from "@nestjs/common";
import { TemplatesService } from "../templates/templates.service";
import { CreateInvitationDto } from "./dto/create-invitation.dto";

@Injectable()
export class InvitationsService {
  constructor(private readonly templates: TemplatesService) {}

  creationOptions() {
    return this.templates.published();
  }

  async selectedTemplate(input: CreateInvitationDto) {
    const [template] = await this.templates.published(input.templateId);
    if (!template) throw new BadRequestException("Template unavailable");
    const { startTime, endTime } = input.event;
    if (endTime && endTime <= startTime)
      throw new BadRequestException("End time must be after start time");
    return template;
  }

  async validate(input: CreateInvitationDto) {
    await this.selectedTemplate(input);
    return { valid: true, data: input };
  }
}
