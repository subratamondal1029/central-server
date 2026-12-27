import { ConfigService } from "@nestjs/config";
import { JwtModule, type JwtModuleOptions } from "@nestjs/jwt";

import type { Config } from "./configuration.js";

/**
 * Global JWT module configuration loaded asynchronously from typed ConfigService.
 */
export const jwtModule = JwtModule.registerAsync({
  inject: [ConfigService],
  useFactory: (config: ConfigService<Config, true>): JwtModuleOptions => {
    const jwtConfig = config.getOrThrow("jwt", { infer: true });

    return {
      secret: jwtConfig.secret,
      signOptions: {
        expiresIn: jwtConfig.expiresIn,
      },
    };
  },
});
