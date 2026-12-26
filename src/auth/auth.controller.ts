import { Body, Controller, Get, Post, UseGuards } from "@nestjs/common";
import { AuthService } from "./auth.service.js";
import { AuthGuard } from "./auth.guard.js";
import { CurrentAdmin } from "./current-admin.decorator.js";
import type { Admins } from "@/generated/prisma/client.js";

@Controller("auth")
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post("/setup")
  async generateQRCode() {
    return await this.authService.setup();
  }

  @Post("/active")
  async activateAuth(@Body("code") code: string) {
    return await this.authService.active(code);
  }

  @Post("/reset")
  async resetAuth(@Body("code") code: string) {
    return await this.authService.reset(code);
  }

  @Post("/login")
  async login(@Body("code") code: string) {
    return await this.authService.login(code);
    // add token in header
  }

  @UseGuards(AuthGuard)
  @Get("/me")
  async getUser(@CurrentAdmin() admin: Admins) {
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
