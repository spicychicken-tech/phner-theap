import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from "@nestjs/common";
import { ApiBearerAuth, ApiOperation, ApiParam, ApiTags } from "@nestjs/swagger";
import { Roles } from "../../common/decorators/roles.decorator";
import { JwtAuthGuard } from "../../common/guards/jwt-auth.guard";
import { RolesGuard } from "../../common/guards/roles.guard";
import { InvitationOriginGuard } from "../invitations/invitation-origin.guard";
import { CategoriesService } from "./categories.service";
import { CreateCategoryDto } from "./dto/create-category.dto";
import { QueryCategoriesDto } from "./dto/query-categories.dto";
import { ReorderCategoriesDto } from "./dto/reorder-categories.dto";
import { UpdateCategoryStatusDto } from "./dto/update-category-status.dto";
import { UpdateCategoryDto } from "./dto/update-category.dto";

@ApiTags("Admin Categories")
@ApiBearerAuth()
@Roles("admin")
@UseGuards(JwtAuthGuard, RolesGuard, InvitationOriginGuard)
@Controller("admin/categories")
export class AdminCategoriesController {
  constructor(private readonly categoriesService: CategoriesService) {}

  @Get()
  @ApiOperation({
    summary: "List ceremony categories for the Admin console (with search & status filters)",
  })
  findAll(@Query() query: QueryCategoriesDto) {
    return this.categoriesService.findAllForAdmin(query);
  }

  @Post()
  @ApiOperation({ summary: "Create a new bilingual ceremony category" })
  create(@Body() dto: CreateCategoryDto) {
    return this.categoriesService.create(dto);
  }

  @Patch("reorder")
  @ApiOperation({ summary: "Persist display sort order for ceremony categories" })
  reorder(@Body() dto: ReorderCategoriesDto) {
    return this.categoriesService.reorder(dto.orderedIds);
  }

  @Get(":id")
  @ApiOperation({ summary: "Get a single category by MongoDB ObjectId or slug" })
  @ApiParam({ name: "id", description: "Category ObjectId or URL slug (e.g. wedding)" })
  findOne(@Param("id") id: string) {
    return this.categoriesService.findOneForAdmin(id);
  }

  @Patch(":id")
  @ApiOperation({ summary: "Update an existing category's bilingual names, slug, icon, or order" })
  @ApiParam({ name: "id", description: "Category ObjectId or URL slug" })
  update(@Param("id") id: string, @Body() dto: UpdateCategoryDto) {
    return this.categoriesService.update(id, dto);
  }

  @Patch(":id/status")
  @ApiOperation({ summary: "Toggle category visibility (active or hidden)" })
  @ApiParam({ name: "id", description: "Category ObjectId or URL slug" })
  updateStatus(@Param("id") id: string, @Body() dto: UpdateCategoryStatusDto) {
    return this.categoriesService.updateStatus(id, dto.isActive);
  }

  @Delete(":id")
  @ApiOperation({ summary: "Delete a category by MongoDB ObjectId or slug" })
  @ApiParam({ name: "id", description: "Category ObjectId or URL slug" })
  remove(@Param("id") id: string) {
    return this.categoriesService.remove(id);
  }
}

@ApiTags("Categories")
@Controller("categories")
export class CategoriesController {
  constructor(private readonly categoriesService: CategoriesService) {}

  @Get()
  @ApiOperation({ summary: "List active ceremony categories ordered by sortOrder" })
  findActive() {
    return this.categoriesService.findPublicActive();
  }
}
