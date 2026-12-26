import { Module } from "@nestjs/common";
import { AuthService } from "./auth.service.js";
import { AuthController } from "./auth.controller.js";
import { DatabaseModule } from "@/database/database.module.js";
import { AuthGuard } from "./auth.guard.js";
import { jwtModule } from "@/config/jwt.config.js";

@Module({
  imports: [DatabaseModule, jwtModule],
  providers: [AuthService, AuthGuard],
  controllers: [AuthController],
  exports: [AuthGuard, AuthService],
})
export class AuthModule {}
