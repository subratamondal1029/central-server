import { Module } from "@nestjs/common";
import { OwnerService } from "./owner.service.js";
import { OwnerController } from "./owner.controller.js";
import { DatabaseModule } from "@/database/database.module.js";
import { AuthModule } from "@/auth/auth.module.js";

@Module({
  imports: [DatabaseModule, AuthModule],
  providers: [OwnerService],
  controllers: [OwnerController],
})
export class OwnerModule {}
