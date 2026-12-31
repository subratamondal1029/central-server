import { Module } from "@nestjs/common";
import { JobService } from "./job.service.js";
import { DatabaseModule } from "@/database/database.module.js";
import { StorageModule } from "@/storage/storage.module.js";

@Module({
  imports: [DatabaseModule, StorageModule],
  providers: [JobService],
  exports: [JobService],
})
export class JobModule {}
