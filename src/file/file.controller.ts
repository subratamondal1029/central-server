import {
  Controller,
  Delete,
  Get,
  Headers,
  HttpCode,
  HttpStatus,
  Post,
  Req,
  Res,
  StreamableFile,
  UseGuards,
} from "@nestjs/common";
import { Throttle } from "@nestjs/throttler";
import { RATE_LIMIT } from "@/config/configuration.js";

import { AuthGuard } from "@/auth/auth.guard.js";
import { OptionalAuth } from "@/auth/optional-auth.decorator.js";
import { FileService } from "./file.service.js";
import type { Request, Response } from "express";
import { CurrentAdmin } from "@/auth/current-admin.decorator.js";
import type { Admin } from "@/generated/prisma/client.js";
import { ZodParam } from "@/common/validation/index.js";
import { type IdDto, idSchema } from "./dto/common.dto.js";

@Controller("file")
export class FileController {
  constructor(private readonly fileService: FileService) {}

  @Post()
  @UseGuards(AuthGuard)
  @Throttle({ default: { limit: RATE_LIMIT.protected, ttl: RATE_LIMIT.ttl } })
  @HttpCode(HttpStatus.ACCEPTED)
  uploadFile(@Req() req: Request) {
    return this.fileService.upload(req);
  }

  @Get(":id")
  @UseGuards(AuthGuard)
  @Throttle({ default: { limit: RATE_LIMIT.protected, ttl: RATE_LIMIT.ttl } })
  @OptionalAuth()
  async getFile(
    @Res({ passthrough: true }) res: Response,
    @ZodParam(idSchema, "id") id: IdDto,
    @Headers("if-none-match") ifNoneMatch?: string,
    @CurrentAdmin() admin?: Admin
  ): Promise<StreamableFile | void> {
    const result = await this.fileService.get(id, ifNoneMatch, !!admin);

    // set header
    res.setHeader(
      "Cache-Control",
      result.public ? "public, max-age=3600, immutable" : "private, no-cache"
    );

    res.setHeader("ETag", result.eTag);

    if (result.isCached) {
      res.status(HttpStatus.NOT_MODIFIED);
      return;
    }

    return new StreamableFile(result.body, {
      type: result.contentType || "application/octet-stream",
      ...(result.contentLength != null ? { length: result.contentLength } : {}),
    });
  }

  @Delete(":id")
  @HttpCode(HttpStatus.NO_CONTENT)
  @UseGuards(AuthGuard)
  @Throttle({ default: { limit: RATE_LIMIT.protected, ttl: RATE_LIMIT.ttl } })
  async deleteFile(@ZodParam(idSchema, "id") id: IdDto): Promise<void> {
    await this.fileService.delete(id);
  }
}
