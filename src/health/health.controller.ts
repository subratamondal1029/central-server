import { Controller, Get } from "@nestjs/common";
import { RawResponse } from "@/common/decorator/raw-response.decorator.js";

@Controller()
export class HealthController {
  @Get("healthz")
  checkHealth() {
    return {
      status: "ok",
      uptime: process.uptime(),
      timestamp: new Date().toISOString(),
    };
  }

  @Get("ping")
  @RawResponse()
  ping(): string {
    return "pong";
  }
}
