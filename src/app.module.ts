import { Module } from "@nestjs/common";
import { APP_GUARD } from "@nestjs/core";
import { ThrottlerGuard, ThrottlerModule } from "@nestjs/throttler";
import { ConfigModule } from "@nestjs/config";
import { ScheduleModule } from "@nestjs/schedule";
import { DatabaseModule } from "./database/database.module.js";
import { StorageModule } from "./storage/storage.module.js";
import { AuthModule } from "./auth/auth.module.js";
import { ProjectModule } from "./project/project.module.js";
import { OwnerModule } from "./owner/owner.module.js";
import { FileModule } from "./file/file.module.js";
import { JobModule } from "./job/job.module.js";

import configuration from "./config/configuration.js";
import { throttlerConfig } from "./config/throttler.config.js";
import { HealthModule } from "./health/health.module.js";

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [configuration],
      skipProcessEnv: true,
    }),
    ThrottlerModule.forRootAsync(throttlerConfig),
    ScheduleModule.forRoot(),
    DatabaseModule,
    StorageModule,
    AuthModule,
    OwnerModule,
    ProjectModule,
    FileModule,
    JobModule,
    HealthModule,
  ],
  providers: [{ provide: APP_GUARD, useClass: ThrottlerGuard }],
})
export class AppModule {}
