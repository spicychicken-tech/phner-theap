import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";
import { Guest, GuestSchema } from "../guests/guest.schema";
import { Invitation, InvitationSchema } from "../invitations/invitation.schema";
import { RsvpResponse, RsvpResponseSchema } from "./rsvp-response.schema";
import { GuestRsvpPublicController, HostRsvpController } from "./rsvp.controller";
import { RsvpService } from "./rsvp.service";

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Invitation.name, schema: InvitationSchema },
      { name: Guest.name, schema: GuestSchema },
      { name: RsvpResponse.name, schema: RsvpResponseSchema },
    ]),
  ],
  controllers: [GuestRsvpPublicController, HostRsvpController],
  providers: [RsvpService],
  exports: [RsvpService],
})
export class RsvpModule {}
