import { Module } from "@nestjs/common";
import { HostProfileController } from "./users.controller";
import { UsersService } from "./users.service";

@Module({
  controllers: [HostProfileController],
  providers: [UsersService],
  exports: [UsersService],
})
export class UsersModule {}
