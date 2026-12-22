import {
  Body,
  Controller,
  Delete,
  Get,
  Header,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from "@nestjs/common";
import { ApiBearerAuth, ApiOperation, ApiParam, ApiTags } from "@nestjs/swagger";
import { CurrentUser } from "../../common/decorators/current-user.decorator";
import { Roles } from "../../common/decorators/roles.decorator";
import { type AuthenticatedUser, JwtAuthGuard } from "../../common/guards/jwt-auth.guard";
import { RolesGuard } from "../../common/guards/roles.guard";
import { InvitationOriginGuard } from "../invitations/invitation-origin.guard";
import { GuestGroupDto } from "./dto/guest-group.dto";
import { CreateGuestDto, ImportGuestsDto, QueryGuestsDto, UpdateGuestDto } from "./dto/guest.dto";
import { GuestsService } from "./guests.service";

@ApiTags("Host Guests")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles("host")
@Controller("host/invitations/:invitationId")
export class GuestsController {
  constructor(private readonly guests: GuestsService) {}

  @Get("guests")
  @Header("Cache-Control", "private, no-store")
  @ApiParam({ name: "invitationId", description: "Invitation ObjectId" })
  @ApiOperation({ summary: "List guest groups, guests, and seat totals for a host invitation" })
  list(
    @CurrentUser() user: AuthenticatedUser,
    @Param("invitationId") invitationId: string,
    @Query() query: QueryGuestsDto
  ) {
    return this.guests.list(user.id, invitationId, query);
  }

  @Post("guest-groups")
  @UseGuards(InvitationOriginGuard)
  @Header("Cache-Control", "private, no-store")
  @ApiParam({ name: "invitationId", description: "Invitation ObjectId" })
  @ApiOperation({ summary: "Create a guest group on a host invitation" })
  createGroup(
    @CurrentUser() user: AuthenticatedUser,
    @Param("invitationId") invitationId: string,
    @Body() dto: GuestGroupDto
  ) {
    return this.guests.createGroup(user.id, invitationId, dto);
  }

  @Patch("guest-groups/:groupId")
  @UseGuards(InvitationOriginGuard)
  @Header("Cache-Control", "private, no-store")
  @ApiParam({ name: "invitationId", description: "Invitation ObjectId" })
  @ApiParam({ name: "groupId", description: "GuestGroup ObjectId" })
  @ApiOperation({ summary: "Rename a guest group on a host invitation" })
  updateGroup(
    @CurrentUser() user: AuthenticatedUser,
    @Param("invitationId") invitationId: string,
    @Param("groupId") groupId: string,
    @Body() dto: GuestGroupDto
  ) {
    return this.guests.updateGroup(user.id, invitationId, groupId, dto);
  }

  @Delete("guest-groups/:groupId")
  @UseGuards(InvitationOriginGuard)
  @Header("Cache-Control", "private, no-store")
  @ApiParam({ name: "invitationId", description: "Invitation ObjectId" })
  @ApiParam({ name: "groupId", description: "GuestGroup ObjectId" })
  @ApiOperation({ summary: "Delete a guest group and unassign its guests" })
  removeGroup(
    @CurrentUser() user: AuthenticatedUser,
    @Param("invitationId") invitationId: string,
    @Param("groupId") groupId: string
  ) {
    return this.guests.removeGroup(user.id, invitationId, groupId);
  }

  @Post("guests")
  @UseGuards(InvitationOriginGuard)
  @Header("Cache-Control", "private, no-store")
  @ApiParam({ name: "invitationId", description: "Invitation ObjectId" })
  @ApiOperation({ summary: "Add a guest with optional group and plus-ones" })
  createGuest(
    @CurrentUser() user: AuthenticatedUser,
    @Param("invitationId") invitationId: string,
    @Body() dto: CreateGuestDto
  ) {
    return this.guests.createGuest(user.id, invitationId, dto);
  }

  @Post("guests/import")
  @UseGuards(InvitationOriginGuard)
  @Header("Cache-Control", "private, no-store")
  @ApiParam({ name: "invitationId", description: "Invitation ObjectId" })
  @ApiOperation({ summary: "Batch import validated guests into a host invitation" })
  importGuests(
    @CurrentUser() user: AuthenticatedUser,
    @Param("invitationId") invitationId: string,
    @Body() dto: ImportGuestsDto
  ) {
    return this.guests.importGuests(user.id, invitationId, dto);
  }

  @Patch("guests/:guestId")
  @UseGuards(InvitationOriginGuard)
  @Header("Cache-Control", "private, no-store")
  @ApiParam({ name: "invitationId", description: "Invitation ObjectId" })
  @ApiParam({ name: "guestId", description: "Guest ObjectId" })
  @ApiOperation({ summary: "Update guest details, group assignment, or plus-ones" })
  updateGuest(
    @CurrentUser() user: AuthenticatedUser,
    @Param("invitationId") invitationId: string,
    @Param("guestId") guestId: string,
    @Body() dto: UpdateGuestDto
  ) {
    return this.guests.updateGuest(user.id, invitationId, guestId, dto);
  }

  @Delete("guests/:guestId")
  @UseGuards(InvitationOriginGuard)
  @Header("Cache-Control", "private, no-store")
  @ApiParam({ name: "invitationId", description: "Invitation ObjectId" })
  @ApiParam({ name: "guestId", description: "Guest ObjectId" })
  @ApiOperation({ summary: "Remove a guest from a host invitation" })
  removeGuest(
    @CurrentUser() user: AuthenticatedUser,
    @Param("invitationId") invitationId: string,
    @Param("guestId") guestId: string
  ) {
    return this.guests.removeGuest(user.id, invitationId, guestId);
  }
}
