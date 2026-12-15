import { Body, Controller, Get, Patch, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiOperation, ApiTags } from "@nestjs/swagger";
import { CurrentUser } from "../../common/decorators/current-user.decorator";
import { Roles } from "../../common/decorators/roles.decorator";
import { type AuthenticatedUser, JwtAuthGuard } from "../../common/guards/jwt-auth.guard";
import { RolesGuard } from "../../common/guards/roles.guard";
import { UpdateHostProfileDto } from "./dto/update-host-profile.dto";
import { UsersService } from "./users.service";

@ApiTags("Host Profile & Settings")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles("host", "admin")
@Controller("host/profile")
export class HostProfileController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  @ApiOperation({ summary: "Get the signed-in host's profile and settings" })
  async getProfile(@CurrentUser() user: AuthenticatedUser) {
    const profile = await this.usersService.getHostProfile(user.id);
    return { profile };
  }

  @Patch()
  @ApiOperation({
    summary: "Update the signed-in host's profile, language, and notification settings",
  })
  async updateProfile(@CurrentUser() user: AuthenticatedUser, @Body() dto: UpdateHostProfileDto) {
    const profile = await this.usersService.updateHostProfile(user.id, dto);
    return { profile };
  }
}
