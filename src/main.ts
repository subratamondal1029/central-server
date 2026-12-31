import { NestFactory, Reflector } from "@nestjs/core";
import { AppModule } from "./app.module.js";
import { ConfigService } from "@nestjs/config";
import { Config } from "./config/configuration.js";
import { HttpExceptionFilter } from "./common/http-exception.filter.js";
import { ResponseInterceptor } from "./common/response.interceptor.js";

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const config = app.get<ConfigService<Config, true>>(ConfigService);
  app.useGlobalInterceptors(new ResponseInterceptor(app.get(Reflector)));
  app.useGlobalFilters(new HttpExceptionFilter(config));
  app.enableShutdownHooks();
  await app.listen(config.getOrThrow("app.port", { infer: true }));
}
await bootstrap();
