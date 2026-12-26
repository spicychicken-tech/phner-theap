import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";
import { Invitation, InvitationSchema } from "../invitations/invitation.schema";
import { GuestGroup, GuestGroupSchema } from "./guest-group.schema";
import { Guest, GuestSchema } from "./guest.schema";
import { GuestsController } from "./guests.controller";
import { GuestsService } from "./guests.service";

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Invitation.name, schema: InvitationSchema },
      { name: GuestGroup.name, schema: GuestGroupSchema },
      { name: Guest.name, schema: GuestSchema },
    ]),
  ],
  controllers: [GuestsController],
  providers: [GuestsService],
  exports: [GuestsService],
})
export class GuestsModule {}
