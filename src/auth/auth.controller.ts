import { Controller, Get, HttpCode, HttpStatus, Post, Res, UseGuards } from "@nestjs/common";
import { Throttle } from "@nestjs/throttler";
import { ZodBody } from "@/common/validation/index.js";
import { AuthService } from "./auth.service.js";
import { AuthGuard } from "./auth.guard.js";
import { CurrentAdmin } from "./current-admin.decorator.js";
import { type AuthCodeDto, authCodeSchema } from "./dto/common.dto.js";
import type { Admin } from "@/generated/prisma/client.js";
import type { Response } from "express";

@Controller("auth")
@Throttle({ default: { limit: 5, ttl: 60_000 } })
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post("/setup")
  async generateQRCode() {
    return await this.authService.setup();
  }

  @Post("/active")
  @HttpCode(HttpStatus.OK)
  async activateAuth(@ZodBody(authCodeSchema) body: AuthCodeDto) {
    return await this.authService.active(body.code);
  }

  @Post("/reset")
  async resetAuth(@ZodBody(authCodeSchema) body: AuthCodeDto) {
    return await this.authService.reset(body.code);
  }

  @Post("/login")
  @HttpCode(HttpStatus.OK)
  async login(
    @Res({ passthrough: true }) res: Response,
    @ZodBody(authCodeSchema) body: AuthCodeDto
  ) {
    const { token } = await this.authService.login(body.code);

    res.setHeader("x-auth-token", token);

    return { token };
  }

  @UseGuards(AuthGuard)
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @Get("/me")
  async getUser(@CurrentAdmin() admin: Admin) {
    return {
      name: admin.name,
      email: admin.email,
      phone: admin.phone,
      bio: admin.bio,
      photo: admin.photo,
      portfolioSite: admin.portfolioSite,
      linkedin: admin.linkedin,
      createdAt: admin.createdAt,
      updatedAt: admin.updatedAt,
    };
  }
}
