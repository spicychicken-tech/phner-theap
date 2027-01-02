import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";
import { Invitation, InvitationSchema } from "../invitations/invitation.schema";
import { GuestFilesController, HostFilesController } from "./uploads.controller";
import { FileStore } from "./file-store";
import { UploadsService } from "./uploads.service";

@Module({
  imports: [MongooseModule.forFeature([{ name: Invitation.name, schema: InvitationSchema }])],
  controllers: [HostFilesController, GuestFilesController],
  providers: [UploadsService, FileStore],
})
export class UploadsModule {}
