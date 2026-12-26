import { Controller, Get, Header, Param } from "@nestjs/common";
import { InvitationDraftsService } from "./invitation-drafts.service";

@Controller("invitations")
export class PublishedInvitationsController {
  constructor(private readonly invitations: InvitationDraftsService) {}

  @Get(":slug")
  @Header("Cache-Control", "no-store")
  read(@Param("slug") slug: string) {
    return this.invitations.publishedCard(slug);
  }
}
