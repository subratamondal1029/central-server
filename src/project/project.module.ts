import { Module } from "@nestjs/common";
import { ProjectService } from "./project.service.js";
import { ProjectController } from "./project.controller.js";
import { DatabaseModule } from "@/database/database.module.js";
import { AuthModule } from "@/auth/auth.module.js";

@Module({
  imports: [DatabaseModule, AuthModule],
  providers: [ProjectService],
  controllers: [ProjectController],
})
export class ProjectModule {}
