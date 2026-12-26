import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Put,
  Query,
  UseGuards,
} from "@nestjs/common";
import { Roles } from "../../common/decorators/roles.decorator";
import { JwtAuthGuard } from "../../common/guards/jwt-auth.guard";
import { RolesGuard } from "../../common/guards/roles.guard";
import { InvitationOriginGuard } from "../invitations/invitation-origin.guard";
import { TemplatesService } from "./templates.service";
import { TemplateDto, EditTemplateDto } from "./template.dto";

@Controller("admin/templates")
@Roles("admin")
@UseGuards(JwtAuthGuard, RolesGuard, InvitationOriginGuard)
export class AdminTemplatesController {
  constructor(private readonly templates: TemplatesService) {}

  @Get()
  list() {
    return this.templates.list();
  }

  @Post("built-ins")
  installBuiltIns() {
    return this.templates.installBuiltIns();
  }

  @Post()
  create(@Body() dto: TemplateDto) {
    return this.templates.create(dto);
  }

  @Put(":id")
  update(@Param("id") id: string, @Body() dto: EditTemplateDto) {
    return this.templates.update(id, dto);
  }

  @Delete(":id")
  remove(@Param("id") id: string, @Query("revision", ParseIntPipe) revision: number) {
    return this.templates.remove(id, revision);
  }
}

@Controller("templates")
export class TemplatesController {
  constructor(private readonly templates: TemplatesService) {}
  @Get()
  list() {
    return this.templates.published();
  }

  @Get(":id")
  detail(@Param("id") id: string) {
    return this.templates.findPublished(id);
  }
}
