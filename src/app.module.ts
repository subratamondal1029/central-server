import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { DatabaseModule } from "./database/database.module.js";
import { StorageModule } from "./storage/storage.module.js";
import { AuthModule } from "./auth/auth.module.js";
import { ProjectModule } from "./project/project.module.js";

import configuration from "./config/configuration.js";

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [configuration],
      skipProcessEnv: true,
    }),
    DatabaseModule,
    StorageModule,
    AuthModule,
    ProjectModule,
  ],
})
export class AppModule {}
