import { Module } from "@nestjs/common";
import { AuthService } from "./auth.service.js";
import { AuthController } from "./auth.controller.js";
import { DatabaseModule } from "@/database/database.module.js";
import { AuthGuard } from "./auth.guard.js";

@Module({
  imports: [DatabaseModule],
  providers: [AuthService, AuthGuard],
  controllers: [AuthController],
  exports: [AuthGuard],
})
export class AuthModule {}
