import { Config } from "@/config/configuration.js";
import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";

import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/generated/client.js";

@Injectable()
export class DatabaseService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  private logger = new Logger(DatabaseService.name);

  constructor(config: ConfigService<Config, true>) {
    const adapter = new PrismaPg({
      connectionString: config.getOrThrow("database.url", { infer: true }),
      connectionTimeoutMillis: config.getOrThrow("database.timeout", { infer: true }),
    });

    super({ adapter });
  }

  async onModuleInit() {
    await this.$connect();
    await this.$queryRaw`SELECT 1`;
    this.logger.log("Database connected successfully");
  }

  async onModuleDestroy() {
    await this.$disconnect();
    this.logger.log("Database disconnected successfully");
  }
}
