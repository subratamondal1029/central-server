import { Config } from "@/config/configuration.js";
import { DatabaseService } from "@/database/database.service.js";
import { HttpException, HttpStatus, Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";

import { generateSecret, generateURI } from "otplib";
import QRCode from "qrcode";

@Injectable()
export class AuthService {
  constructor(
    private readonly config: ConfigService<Config, true>,
    private readonly databaseService: DatabaseService
  ) {}

  async generateSecret() {
    const APP_NAME = this.config.getOrThrow("app.name", { infer: true });

    const admin = await this.databaseService.admins.findUnique({
      where: {
        id: true,
      },
    });

    if (!admin) {
      throw new HttpException("Admin not found", HttpStatus.NOT_FOUND);
    }

    const secret = generateSecret();

    const uri = generateURI({
      issuer: APP_NAME,
      label: admin.email,
      secret,
    });

    const qrCode = await QRCode.toDataURL(uri);

    return { secret, uri, qrCode };
  }
}
