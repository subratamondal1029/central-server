import { ConfigService } from "@nestjs/config";
import type { ThrottlerAsyncOptions, ThrottlerModuleOptions } from "@nestjs/throttler";
import type { Config } from "./configuration.js";

/**
 * Async configuration options for `ThrottlerModule`.
 */
export const throttlerConfig: ThrottlerAsyncOptions = {
  inject: [ConfigService],
  useFactory: (config: ConfigService<Config, true>): ThrottlerModuleOptions => [
    {
      ttl: config.getOrThrow("rateLimit.ttl", { infer: true }),
      limit: config.getOrThrow("rateLimit.global", { infer: true }),
    },
  ],
};
