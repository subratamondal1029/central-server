import { Module } from "@nestjs/common";
import { DatabaseModule } from "../database/database.module.js";
import { FileController } from "./file.controller.js";
import { FileService } from "./file.service.js";
import { AuthModule } from "@/auth/auth.module.js";
import { StorageModule } from "@/storage/storage.module.js";
import { JobModule } from "@/job/job.module.js";

@Module({
  imports: [AuthModule, DatabaseModule, StorageModule, JobModule],
  controllers: [FileController],
  providers: [FileService],
  exports: [FileService],
})
export class FileModule {}
