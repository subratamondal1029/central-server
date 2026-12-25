import { NestFactory } from "@nestjs/core";
import { AppModule } from "./app.module.js";
import { ConfigService } from "@nestjs/config";
import { Config } from "./config/configuration.js";

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const config = app.get<ConfigService<Config, true>>(ConfigService);
  app.enableShutdownHooks();
  await app.listen(config.getOrThrow("app.port", { infer: true }));
}
await bootstrap();
