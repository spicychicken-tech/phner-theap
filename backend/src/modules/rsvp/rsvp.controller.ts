import { Body, Controller, Get, Header, Param, Post, Query, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiOperation, ApiParam, ApiTags } from "@nestjs/swagger";
import { CurrentUser } from "../../common/decorators/current-user.decorator";
import { Roles } from "../../common/decorators/roles.decorator";
import { type AuthenticatedUser, JwtAuthGuard } from "../../common/guards/jwt-auth.guard";
import { RolesGuard } from "../../common/guards/roles.guard";
import { QueryGuestRsvpDto, SubmitRsvpDto } from "./dto/rsvp.dto";
import { RsvpService } from "./rsvp.service";

@ApiTags("Guest RSVP")
@Controller("guest/invitations/:slug/rsvp")
export class GuestRsvpPublicController {
  constructor(private readonly rsvp: RsvpService) {}

  @Get()
  @Header("Cache-Control", "no-store")
  @ApiParam({ name: "slug", description: "Published invitation UUID slug" })
  @ApiOperation({ summary: "Load guest RSVP state and record open if a personal token is passed" })
  load(@Param("slug") slug: string, @Query() query: QueryGuestRsvpDto) {
    return this.rsvp.loadPublicRsvpState(slug, query.token);
  }

  @Post()
  @Header("Cache-Control", "no-store")
  @ApiParam({ name: "slug", description: "Published invitation UUID slug" })
  @ApiOperation({ summary: "Submit or update a guest RSVP reply and meal preference" })
  submit(@Param("slug") slug: string, @Body() dto: SubmitRsvpDto) {
    return this.rsvp.submitPublicRsvp(slug, dto);
  }
}

@ApiTags("Host RSVP")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles("host")
@Controller("host/invitations/:invitationId/rsvp")
export class HostRsvpController {
  constructor(private readonly rsvp: RsvpService) {}

  @Get()
  @Header("Cache-Control", "private, no-store")
  @ApiParam({ name: "invitationId", description: "Invitation ObjectId" })
  @ApiOperation({ summary: "Get RSVP totals, meal counts, who opened, and replies for a host" })
  report(@CurrentUser() user: AuthenticatedUser, @Param("invitationId") invitationId: string) {
    return this.rsvp.getHostReport(user.id, invitationId);
  }
}
