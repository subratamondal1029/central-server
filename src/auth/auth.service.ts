import { Config } from "@/config/configuration.js";
import { DatabaseService } from "@/database/database.service.js";
import { HttpException, HttpStatus, Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";

import { generateSecret, verify, generateURI } from "otplib";
import QRCode from "qrcode";

import type { Admin } from "@prisma/generated/client.js";
import { JwtService } from "@nestjs/jwt";

type JwtPayload = {
  sub: boolean;
};

@Injectable()
export class AuthService {
  private jwtConfig: Config["jwt"];
  constructor(
    private readonly config: ConfigService<Config, true>,
    private readonly jwtService: JwtService,
    private readonly databaseService: DatabaseService
  ) {
    this.jwtConfig = this.config.getOrThrow("jwt", { infer: true });
  }

  private async findAdmin(): Promise<Admin> {
    const admin = await this.databaseService.admin.findUnique({
      where: {
        id: true,
      },
    });

    if (!admin) {
      throw new HttpException("Admin not found", HttpStatus.NOT_FOUND);
    }

    return admin;
  }

  private async generateQr(secret: string, email: string) {
    const APP_NAME = this.config.getOrThrow("app.name", { infer: true });

    const uri = generateURI({
      issuer: APP_NAME,
      label: email,
      secret,
    });

    const qrCode = await QRCode.toDataURL(uri);

    return { uri, qrCode };
  }

  private async verifyCode(secret: string, code: string) {
    // Verify the code against the secret
    const result = await verify({
      token: code,
      secret: secret,
    });

    return result.valid;
  }

  async setup(): Promise<{
    uri: string;
    qrCode: string;
    secret: string;
  }> {
    const admin = await this.findAdmin();

    if (admin.authEnable) throw new HttpException("Auth is already active", HttpStatus.FORBIDDEN);

    let secret: string | null = admin.authSecret;

    if (!secret) {
      secret = generateSecret();
      await this.databaseService.admin.update({
        where: {
          id: admin.id,
        },
        data: {
          authSecret: secret,
        },
      });
    }

    const { uri, qrCode } = await this.generateQr(secret, admin.email);

    return { uri, qrCode, secret };
  }

  async active(code: string): Promise<void> {
    const admin = await this.findAdmin();

    if (!admin.authSecret) {
      throw new HttpException("Auth secret not found", HttpStatus.FORBIDDEN);
    }

    if (admin.authEnable) {
      throw new HttpException("Auth is already active", HttpStatus.FORBIDDEN);
    }

    const isValid = await this.verifyCode(admin.authSecret, code);

    if (!isValid) {
      throw new HttpException("Invalid code", HttpStatus.UNAUTHORIZED);
    }

    await this.databaseService.admin.update({
      where: {
        id: admin.id,
      },
      data: {
        authEnable: true,
        authEnableAt: new Date(),
      },
    });
  }

  async reset(code: string): Promise<{
    uri: string;
    qrCode: string;
    secret: string;
  }> {
    const admin = await this.findAdmin();

    if (!admin.authEnable || !admin.authSecret) {
      throw new HttpException("Auth is not enabled", HttpStatus.FORBIDDEN);
    }

    const isValid = await this.verifyCode(admin.authSecret, code);

    if (!isValid) {
      throw new HttpException("Invalid code", HttpStatus.UNAUTHORIZED);
    }

    const secret = generateSecret();
    await this.databaseService.admin.update({
      where: {
        id: admin.id,
      },
      data: {
        authSecret: secret,
        authEnable: false,
        authEnableAt: null,
      },
    });

    const { uri, qrCode } = await this.generateQr(secret, admin.email);

    return { uri, qrCode, secret };
  }

  async verifyToken(token: string): Promise<Admin | null> {
    try {
      const decoded = (await this.jwtService.verifyAsync(token, {
        secret: this.jwtConfig.secret,
      })) as JwtPayload | null;

      if (!decoded || !decoded.sub) {
        return null;
      }

      return await this.databaseService.admin.findUnique({
        where: {
          id: decoded.sub,
        },
      });
    } catch {
      return null;
    }
  }

  async login(code: string): Promise<{
    token: string;
  }> {
    const admin = await this.findAdmin();

    if (!admin.authEnable || !admin.authSecret) {
      throw new HttpException("Auth is not enabled", HttpStatus.FORBIDDEN);
    }

    const isValid = await this.verifyCode(admin.authSecret, code);

    if (!isValid) {
      throw new HttpException("Invalid code", HttpStatus.UNAUTHORIZED);
    }

    const token = this.jwtService.sign({ sub: admin.id }, this.jwtConfig);

    return { token };
  }
}
