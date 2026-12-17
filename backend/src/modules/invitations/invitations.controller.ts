import { Body, Controller, Get, Header, HttpCode, Post, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiOperation, ApiTags } from "@nestjs/swagger";
import { Roles } from "../../common/decorators/roles.decorator";
import { CurrentUser } from "../../common/decorators/current-user.decorator";
import { type AuthenticatedUser, JwtAuthGuard } from "../../common/guards/jwt-auth.guard";
import { InvitationOriginGuard } from "./invitation-origin.guard";
import { InvitationDraftsService } from "./invitation-drafts.service";
import { RolesGuard } from "../../common/guards/roles.guard";
import { CreateInvitationDto } from "./dto/create-invitation.dto";
import { InvitationsService } from "./invitations.service";

@ApiTags("Host Invitations")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles("host")
@Controller("host/invitations")
export class InvitationsController {
  constructor(
    private readonly invitations: InvitationsService,
    private readonly drafts: InvitationDraftsService
  ) {}

  @Post()
  @UseGuards(InvitationOriginGuard)
  @Header("Cache-Control", "private, no-store")
  @ApiOperation({ summary: "Create a private invitation draft for the signed-in host" })
  create(@CurrentUser() user: AuthenticatedUser, @Body() input: CreateInvitationDto) {
    return this.drafts.create(user.id, input);
  }

  @Get()
  @Header("Cache-Control", "private, no-store")
  @ApiOperation({ summary: "List the signed-in host's invitation drafts" })
  list(@CurrentUser() user: AuthenticatedUser) {
    return this.drafts.list(user.id);
  }

  @Get("creation-options")
  @Header("Cache-Control", "private, no-store")
  @ApiOperation({ summary: "Get available template choices for the invitation form" })
  creationOptions() {
    return this.invitations.creationOptions();
  }

  @Post("validate")
  @HttpCode(200)
  @Header("Cache-Control", "private, no-store")
  @ApiOperation({ summary: "Check one event for review without saving an invitation" })
  validate(@Body() input: CreateInvitationDto) {
    return this.invitations.validate(input);
  }
}
