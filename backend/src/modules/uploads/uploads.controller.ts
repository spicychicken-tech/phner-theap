import {
  applyDecorators,
  Controller,
  Delete,
  Get,
  Header,
  HttpCode,
  Param,
  ParseUUIDPipe,
  Post,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from "@nestjs/common";
import { FileInterceptor } from "@nestjs/platform-express";
import { ApiBearerAuth, ApiBody, ApiConsumes, ApiTags } from "@nestjs/swagger";
import { CurrentUser } from "../../common/decorators/current-user.decorator";
import { Roles } from "../../common/decorators/roles.decorator";
import { type AuthenticatedUser, JwtAuthGuard } from "../../common/guards/jwt-auth.guard";
import { RolesGuard } from "../../common/guards/roles.guard";
import { InvitationOriginGuard } from "../invitations/invitation-origin.guard";
import { fileLimit, type Upload } from "./prepare-file";
import { UploadsService } from "./uploads.service";

const uuid = new ParseUUIDPipe({ version: "4" });
const fileResponse = () =>
  applyDecorators(
    Header("Cache-Control", "private, no-store"),
    Header("X-Content-Type-Options", "nosniff"),
    Header("Content-Security-Policy", "default-src 'none'; sandbox"),
    Header("Cross-Origin-Resource-Policy", "same-site")
  );

@ApiTags("Host invitation files")
@ApiBearerAuth()
@Controller("host/invitations/:id/files")
@UseGuards(JwtAuthGuard, RolesGuard, InvitationOriginGuard)
@Roles("host")
export class HostFilesController {
  constructor(private readonly files: UploadsService) {}

  @Get()
  @Header("Cache-Control", "private, no-store")
  list(@CurrentUser() user: AuthenticatedUser, @Param("id") id: string) {
    return this.files.list(user.id, id);
  }

  @Post()
  @ApiConsumes("multipart/form-data")
  @ApiBody({
    schema: { type: "object", properties: { file: { type: "string", format: "binary" } } },
  })
  @UseInterceptors(
    FileInterceptor("file", { limits: { files: 1, fields: 0, fileSize: fileLimit + 1 } })
  )
  add(
    @CurrentUser() user: AuthenticatedUser,
    @Param("id") id: string,
    @UploadedFile() file?: Upload
  ) {
    return this.files.add(user.id, id, file);
  }

  @Get(":fileId")
  @fileResponse()
  download(
    @CurrentUser() user: AuthenticatedUser,
    @Param("id") id: string,
    @Param("fileId", uuid) fileId: string
  ) {
    return this.files.hostFile(user.id, id, fileId);
  }

  @Delete(":fileId")
  @HttpCode(204)
  remove(
    @CurrentUser() user: AuthenticatedUser,
    @Param("id") id: string,
    @Param("fileId", uuid) fileId: string
  ) {
    return this.files.remove(user.id, id, fileId);
  }
}

@ApiTags("Guest invitation files")
@Controller("guest/invitations/:slug/files")
export class GuestFilesController {
  constructor(private readonly files: UploadsService) {}

  @Get(":fileId")
  @fileResponse()
  download(@Param("slug", uuid) slug: string, @Param("fileId", uuid) fileId: string) {
    return this.files.guestFile(slug, fileId);
  }
}
