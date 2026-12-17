import { BadRequestException, Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { CreateInvitationDto } from "./dto/create-invitation.dto";

// PT-012 will supply eligible templates. Keep this temporary selection out of production.
const samples = [
  {
    id: "tpl-rose-confetti",
    name: { en: "Minimalist Rose Soirée", km: "រាត្រីខួបកំណើតបែបទំនើប" },
    ceremony: { en: "Birthday", km: "ខួបកំណើត" },
  },
  {
    id: "tpl-emerald-ivory",
    name: { en: "Emerald Courtyard Blessing", km: "សិរីមង្គលគេហដ្ឋាន" },
    ceremony: { en: "House blessing", km: "ឡើងគេហដ្ឋានថ្មី" },
  },
];

@Injectable()
export class InvitationsService {
  constructor(private readonly config: ConfigService) {}

  creationOptions() {
    const env = this.config.get<string>("NODE_ENV");
    return env === "development" || env === "test" ? samples : [];
  }

  validate(input: CreateInvitationDto) {
    if (!this.creationOptions().some((option) => option.id === input.templateId)) {
      throw new BadRequestException("Template unavailable");
    }
    const { startTime, endTime } = input.event;
    if (endTime && endTime <= startTime) {
      throw new BadRequestException("End time must be after start time");
    }
    return { valid: true, data: input };
  }
}
