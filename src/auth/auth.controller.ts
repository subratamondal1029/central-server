import { Body, Controller, Get, HttpCode, HttpStatus, Post, Res, UseGuards } from "@nestjs/common";
import { AuthService } from "./auth.service.js";
import { AuthGuard } from "./auth.guard.js";
import { CurrentAdmin } from "./current-admin.decorator.js";
import type { Admin } from "@/generated/prisma/client.js";
import type { Response } from "express";

@Controller("auth")
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post("/setup")
  async generateQRCode() {
    return await this.authService.setup();
  }

  @Post("/active")
  @HttpCode(HttpStatus.OK)
  async activateAuth(@Body("code") code: string) {
    return await this.authService.active(code);
  }

  @Post("/reset")
  async resetAuth(@Body("code") code: string) {
    return await this.authService.reset(code);
  }

  @Post("/login")
  @HttpCode(HttpStatus.OK)
  async login(@Res({ passthrough: true }) res: Response, @Body("code") code: string) {
    const { token } = await this.authService.login(code);

    res.setHeader("x-auth-token", token);

    return { token };
  }

  @UseGuards(AuthGuard)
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
