import { Controller, Get, Post, Patch, Body, Param, Query } from "@nestjs/common";

import { FontsService } from "./fonts.service";
import { CreateFontDto } from "./dto/create-font.dto";
import { UpdateFontDto } from "./dto/update-font.dto";
import { UpdateFontStatusDto } from "./dto/update-font-status.dto";
import { QueryFontDto } from "./dto/query-font.dto";

@Controller("fonts")
export class FontsController {
  constructor(private readonly fontsService: FontsService) {}

  @Get("catalog")
  getCatalog(@Query() query: QueryFontDto) {
    return this.fontsService.getCatalog(query);
  }

  @Get()
  findAll(@Query() query: QueryFontDto) {
    return this.fontsService.findAll(query);
  }

  @Post()
  create(@Body() dto: CreateFontDto) {
    return this.fontsService.create(dto);
  }

  @Get(":id")
  findOne(@Param("id") id: string) {
    return this.fontsService.findOne(id);
  }

  @Patch(":id")
  update(@Param("id") id: string, @Body() dto: UpdateFontDto) {
    return this.fontsService.update(id, dto);
  }

  @Patch(":id/status")
  updateStatus(@Param("id") id: string, @Body() dto: UpdateFontStatusDto) {
    return this.fontsService.updateStatus(id, dto.isActive);
  }
}
