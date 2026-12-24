import { Body, Controller, Header, HttpCode, Post, UseGuards } from "@nestjs/common";
import { ApiOperation, ApiTags } from "@nestjs/swagger";
import { PreviewAuditDto } from "./dto/preview-audit.dto";
import { InvitationOriginGuard } from "./invitation-origin.guard";
import { PreviewAuditService } from "./preview-audit.service";

@ApiTags("Invitation Preview")
@Controller("preview")
export class PreviewController {
  constructor(private readonly previewAudit: PreviewAuditService) {}

  @Post("audit")
  @HttpCode(200)
  @UseGuards(InvitationOriginGuard)
  @Header("Cache-Control", "private, no-store")
  @ApiOperation({
    summary: "Emulate a target device with Playwright and validate responsive layout",
  })
  audit(@Body() input: PreviewAuditDto) {
    return this.previewAudit.audit(input);
  }
}
