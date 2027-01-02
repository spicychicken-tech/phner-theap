import { TemplatesModule } from "../templates/templates.module";
import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";
import { OrdersModule } from "../orders/orders.module";
import { UploadsModule } from "../uploads/uploads.module";
import { Invitation, InvitationSchema } from "./invitation.schema";
import { InvitationDraftsService } from "./invitation-drafts.service";
import { GuestCardsController, InvitationsController } from "./invitations.controller";
import { InvitationsService } from "./invitations.service";
import { PreviewAuditService } from "./preview-audit.service";
import { PreviewController } from "./preview.controller";

@Module({
  imports: [
    UploadsModule,
    TemplatesModule,
    MongooseModule.forFeature([{ name: Invitation.name, schema: InvitationSchema }]),
    OrdersModule,
  ],
  controllers: [GuestCardsController, InvitationsController, PreviewController],
  providers: [InvitationsService, InvitationDraftsService, PreviewAuditService],
})
export class InvitationsModule {}
