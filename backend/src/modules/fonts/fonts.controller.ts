import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  Patch,
  Post,
  Put,
  Query,
  UseGuards,
} from "@nestjs/common";
import { ApiBearerAuth, ApiOperation, ApiTags } from "@nestjs/swagger";
import { Throttle, ThrottlerGuard } from "@nestjs/throttler";
import { Roles } from "../../common/decorators/roles.decorator";
import { BrowseFontsDto } from "./dto/browse-fonts.dto";
import { CreateFontDto } from "./dto/create-font.dto";
import { QueryFontDto } from "./dto/query-font.dto";
import { UpdateFontAssignmentsDto } from "./dto/update-font-assignments.dto";
import { UpdateFontStatusDto } from "./dto/update-font-status.dto";
import { UpdateFontDto } from "./dto/update-font.dto";
import { FontAdminGuard } from "./font-admin.guard";
import { FontsService } from "./fonts.service";
import { TypographyService } from "./typography.service";

@ApiTags("fonts")
@Controller("fonts")
// @UseGuards(FontAdminGuard)
export class FontsController {
  constructor(
    private readonly fonts: FontsService,
    private readonly typography: TypographyService
  ) {}

  @Get("catalog")
  @Roles("admin")
  @ApiBearerAuth()
  getCatalog(@Query() query: BrowseFontsDto) {
    return this.fonts.getCatalog(query, true);
  }

  @Get("browse")
  @Roles("admin")
  @ApiBearerAuth()
  browse(@Query() query: BrowseFontsDto) {
    return this.fonts.getCatalog(query);
  }

  @Get("browse/:family")
  @Roles("admin")
  @ApiBearerAuth()
  browseDetails(@Param("family") family: string) {
    return this.fonts.getCatalogFont(family);
  }

  @Post("catalog/refresh")
  @HttpCode(200)
  @Roles("admin")
  @ApiBearerAuth()
  @UseGuards(ThrottlerGuard)
  @Throttle({ default: { limit: 3, ttl: 60_000 } })
  refreshCatalog(@Query() query: BrowseFontsDto) {
    return this.fonts.refreshCatalog(query.sort);
  }

  @Get("active")
  @ApiOperation({ summary: "Get public active font and typography configuration" })
  getActive() {
    return this.fonts.getActiveConfiguration();
  }

  @Get("assignments")
  @Roles("admin")
  @ApiBearerAuth()
  getAssignments() {
    return this.typography.listAssignments();
  }

  @Put("assignments")
  @Roles("admin")
  @ApiBearerAuth()
  replaceAssignments(@Body() dto: UpdateFontAssignmentsDto) {
    return this.typography.replaceAssignments(dto.assignments);
  }

  @Get()
  @Roles("admin")
  @ApiBearerAuth()
  findAll(@Query() query: QueryFontDto) {
    return this.fonts.findAll(query);
  }

  @Post()
  @Roles("admin")
  @ApiBearerAuth()
  create(@Body() dto: CreateFontDto) {
    return this.fonts.create(dto);
  }

  @Get(":id")
  @Roles("admin")
  @ApiBearerAuth()
  findOne(@Param("id") id: string) {
    return this.fonts.findOne(id);
  }

  @Patch(":id")
  @Roles("admin")
  @ApiBearerAuth()
  update(@Param("id") id: string, @Body() dto: UpdateFontDto) {
    return this.fonts.update(id, dto);
  }

  @Patch(":id/status")
  @Roles("admin")
  @ApiBearerAuth()
  updateStatus(@Param("id") id: string, @Body() dto: UpdateFontStatusDto) {
    return this.fonts.updateStatus(id, dto.isActive);
  }

  @Patch(":id/default")
  @Roles("admin")
  @ApiBearerAuth()
  setDefault(@Param("id") id: string) {
    return this.fonts.setDefault(id);
  }

  @Delete(":id")
  @HttpCode(204)
  @Roles("admin")
  @ApiBearerAuth()
  delete(@Param("id") id: string) {
    return this.fonts.delete(id);
  }
}
