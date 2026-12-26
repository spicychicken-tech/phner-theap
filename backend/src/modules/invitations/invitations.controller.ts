import {
  Body,
  Controller,
  Get,
  Header,
  HttpCode,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from "@nestjs/common";
import { ApiBearerAuth, ApiOperation, ApiParam, ApiTags } from "@nestjs/swagger";
import { Roles } from "../../common/decorators/roles.decorator";
import { CurrentUser } from "../../common/decorators/current-user.decorator";
import { type AuthenticatedUser, JwtAuthGuard } from "../../common/guards/jwt-auth.guard";
import { InvitationOriginGuard } from "./invitation-origin.guard";
import { InvitationDraftsService } from "./invitation-drafts.service";
import { RolesGuard } from "../../common/guards/roles.guard";
import { CreateInvitationDto } from "./dto/create-invitation.dto";
import { QueryInvitationsDto } from "./dto/query-invitations.dto";
import { ResetDesignDto, UpdateInvitationDesignDto } from "./dto/update-invitation-design.dto";
import { UpdateInvitationDto } from "./dto/update-invitation.dto";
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
  @ApiOperation({ summary: "List the signed-in host's draft and published invitations" })
  list(@CurrentUser() user: AuthenticatedUser, @Query() query: QueryInvitationsDto) {
    return this.drafts.list(user.id, query.status);
  }

  @Get("creation-options")
  @Header("Cache-Control", "private, no-store")
  @ApiOperation({ summary: "Get available template choices for the invitation form" })
  creationOptions() {
    return this.invitations.creationOptions();
  }

  @Get(":id")
  @Header("Cache-Control", "private, no-store")
  @ApiParam({ name: "id", description: "Invitation ObjectId" })
  @ApiOperation({ summary: "Get one invitation owned by the signed-in host" })
  findOne(@CurrentUser() user: AuthenticatedUser, @Param("id") id: string) {
    return this.drafts.findOne(user.id, id);
  }

  @Get(":id/design")
  @Header("Cache-Control", "private, no-store")
  @ApiParam({ name: "id", description: "Invitation ObjectId" })
  @ApiOperation({ summary: "Get a paid invitation with its canvas design for the editor" })
  getDesign(@CurrentUser() user: AuthenticatedUser, @Param("id") id: string) {
    return this.drafts.getById(user.id, id);
  }

  @Patch(":id/design")
  @UseGuards(InvitationOriginGuard)
  @Header("Cache-Control", "private, no-store")
  @ApiParam({ name: "id", description: "Invitation ObjectId" })
  @ApiOperation({ summary: "Save a working draft copy of the invitation design" })
  updateDesign(
    @CurrentUser() user: AuthenticatedUser,
    @Param("id") id: string,
    @Body() design: UpdateInvitationDesignDto
  ) {
    return this.drafts.updateDesign(user.id, id, design);
  }

  @Post(":id/design/reset")
  @HttpCode(200)
  @UseGuards(InvitationOriginGuard)
  @Header("Cache-Control", "private, no-store")
  @ApiParam({ name: "id", description: "Invitation ObjectId" })
  @ApiOperation({ summary: "Reset the draft design to finalized or starter template" })
  resetDesign(
    @CurrentUser() user: AuthenticatedUser,
    @Param("id") id: string,
    @Body() input: ResetDesignDto
  ) {
    return this.drafts.resetDesign(user.id, id, input.target);
  }

  @Post("validate")
  @HttpCode(200)
  @Header("Cache-Control", "private, no-store")
  @ApiOperation({ summary: "Check one event for review without saving an invitation" })
  validate(@Body() input: CreateInvitationDto) {
    return this.invitations.validate(input);
  }

  @Patch(":id")
  @UseGuards(InvitationOriginGuard)
  @Header("Cache-Control", "private, no-store")
  @ApiParam({ name: "id", description: "Invitation ObjectId" })
  @ApiOperation({ summary: "Save updated title and event details on a host invitation" })
  update(
    @CurrentUser() user: AuthenticatedUser,
    @Param("id") id: string,
    @Body() input: UpdateInvitationDto
  ) {
    return this.drafts.update(user.id, id, input);
  }

  @Patch(":id/publish")
  @UseGuards(InvitationOriginGuard)
  @Header("Cache-Control", "private, no-store")
  @ApiParam({ name: "id", description: "Invitation ObjectId" })
  @ApiOperation({ summary: "Publish a host invitation" })
  publish(@CurrentUser() user: AuthenticatedUser, @Param("id") id: string) {
    return this.drafts.publish(user.id, id);
  }

  @Patch(":id/unpublish")
  @UseGuards(InvitationOriginGuard)
  @Header("Cache-Control", "private, no-store")
  @ApiParam({ name: "id", description: "Invitation ObjectId" })
  @ApiOperation({ summary: "Unpublish an invitation back to draft status" })
  unpublish(@CurrentUser() user: AuthenticatedUser, @Param("id") id: string) {
    return this.drafts.unpublish(user.id, id);
  }
}

@Controller("guest/invitations")
export class GuestCardsController {
  constructor(private readonly drafts: InvitationDraftsService) {}

  @Get(":slug")
  @Header("Cache-Control", "no-store")
  get(@Param("slug") slug: string) {
    return this.drafts.publishedCard(slug);
  }
}
