import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  GoneException,
  Injectable,
  NotFoundException,
  PayloadTooLargeException,
} from "@nestjs/common";
import { DatabaseService } from "../database/database.service.js";
import busboy from "busboy";
import { randomUUID } from "node:crypto";
import { StorageService } from "@/storage/storage.service.js";
import { pipeline } from "node:stream/promises";
import { Request } from "express";
import { PrismaClientKnownRequestError } from "@/generated/prisma/internal/prismaNamespace.js";
import { IdDto } from "./dto/common.dto.js";
import { Readable } from "node:stream";
import { ConfigService } from "@nestjs/config";
import { Config } from "@/config/configuration.js";
import { JobService } from "@/job/job.service.js";

@Injectable()
export class FileService {
  constructor(
    private readonly config: ConfigService<Config, true>,
    private readonly database: DatabaseService,
    private readonly storage: StorageService,
    private readonly job: JobService
  ) {}

  async upload(req: Request): Promise<{ id: string }> {
    if (!req.is("multipart/form-data")) throw new BadRequestException("Expected multipart");

    const fileUploadConfig = this.config.getOrThrow("fileUpload", { infer: true });
    const bb = busboy({
      headers: req.headers,
      limits: { files: fileUploadConfig.maxFileCount, fileSize: fileUploadConfig.maxFileSize },
    });
    const key = `uploads/${randomUUID()}`;
    let upload: Promise<unknown> | undefined;

    const { id: fileId } = await this.database.file.create({
      data: {
        key,
      },
      select: {
        id: true,
      },
    });

    // store name and size after upload finishes

    bb.on("file", (_field, file, info) => {
      upload = this.storage
        .uploadStream(key, file, info.mimeType)
        .then(async () => {
          if (!file.truncated) return; // file upload not skipped after limit hit
          await this.storage.delete(key);
          await this.delete(key);
          throw new PayloadTooLargeException();
        })
        .then(
          () => null,
          (err: unknown) => {
            file.resume(); // drain, or the request hangs
            return err;
          }
        );
    });

    try {
      await pipeline(req, bb);
    } catch {
      await upload;
      throw new BadRequestException("Upload interrupted or malformed");
    }

    if (!upload) throw new BadRequestException("No file");

    const error = await upload;
    if (error) throw error;

    // add file processing job
    await this.job.addJob("FILE_PROCESSING", {
      fileId,
    });
    return { id: fileId };
  }

  async get(
    id: IdDto,
    eTag?: string,
    isAdmin: boolean = false
  ): Promise<
    { public: boolean; eTag: string } & (
      | { isCached: true }
      | { isCached: false; body: Readable; contentType?: string; contentLength?: number }
    )
  > {
    const file = await this.database.file.findUnique({
      where: { id },
      select: { id: true, key: true, ready: true, deleted: true, isPublic: true },
    });

    if (!file) throw new NotFoundException("File not found");
    if (!file.ready) throw new ConflictException("File is not ready yet to read");

    if (file.deleted) throw new GoneException("File no longer exists");

    if (!file.isPublic && !isAdmin) {
      throw new ForbiddenException("Access denied");
    }

    const isCached = eTag === file.id;

    if (!isCached) {
      const fileRes = await this.storage.getStream(file.key);
      return {
        public: file.isPublic,
        eTag: file.id,
        isCached,
        body: fileRes.stream,
        contentType: fileRes.contentType,
        contentLength: fileRes.contentLength,
      };
    } else {
      return {
        public: file.isPublic,
        eTag: file.id,
        isCached,
      };
    }
  }

  async delete(id: IdDto): Promise<void> {
    try {
      await this.database.file.update({
        where: { id, deleted: false },
        data: { deleted: true }, // clean-up worker will delete
      });
    } catch (error) {
      if (error instanceof PrismaClientKnownRequestError && error.code === "P2025") {
        throw new NotFoundException("File not found", { cause: error });
      } else throw error;
    }
  }

  async deleteMany(ids: IdDto[]): Promise<void> {
    try {
      await this.database.file.updateMany({
        where: { id: { in: ids }, deleted: false },
        data: { deleted: true }, // clean-up worker will delete
      });
    } catch (error) {
      if (error instanceof PrismaClientKnownRequestError && error.code === "P2025") {
        throw new NotFoundException("File not found", { cause: error });
      } else throw error;
    }
  }
}
