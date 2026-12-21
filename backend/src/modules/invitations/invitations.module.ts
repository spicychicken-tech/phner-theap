import { TemplatesModule } from "../templates/templates.module";
import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";
import { OrdersModule } from "../orders/orders.module";
import { Invitation, InvitationSchema } from "./invitation.schema";
import { InvitationDraftsService } from "./invitation-drafts.service";
import { InvitationsController } from "./invitations.controller";
import { InvitationsService } from "./invitations.service";

@Module({
  imports: [
    TemplatesModule,
    MongooseModule.forFeature([{ name: Invitation.name, schema: InvitationSchema }]),
    OrdersModule,
  ],
  controllers: [InvitationsController],
  providers: [InvitationsService, InvitationDraftsService],
})
export class InvitationsModule {}
