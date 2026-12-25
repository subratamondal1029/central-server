import { Injectable, OnModuleDestroy } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";

import { DeleteObjectCommand, GetObjectCommand, S3Client } from "@aws-sdk/client-s3";

import { Readable } from "node:stream";
import { createReadStream } from "node:fs";
import { Upload } from "@aws-sdk/lib-storage";

/*
Database schema
- key (use folder/id)
- bucket
- contentType
- size
- originalName
- createdAt
*/

@Injectable()
export class StorageService implements OnModuleDestroy {
  private readonly client: S3Client;
  private readonly bucket: string;

  constructor(config: ConfigService) {
    this.client = new S3Client({
      endpoint: config.getOrThrow<string>("STORAGE_ENDPOINT_URL"),
      region: config.getOrThrow<string>("STORAGE_REGION"),

      credentials: {
        accessKeyId: config.getOrThrow<string>("STORAGE_ACCESS_KEY"),
        secretAccessKey: config.getOrThrow<string>("STORAGE_SECRET_KEY"),
      },

      forcePathStyle: true,
    });

    this.bucket = config.getOrThrow<string>("STORAGE_BUCKET");
  }

  async uploadFromPath(key: string, path: string, contentType: string): Promise<void> {
    const stream = createReadStream(path);
    await this.uploadStream(key, stream, contentType);
  }

  async uploadStream(key: string, stream: Readable, contentType: string): Promise<void> {
    const upload = new Upload({
      client: this.client,
      params: {
        Bucket: this.bucket,
        Key: key,
        Body: stream,
        ContentType: contentType,
      },
    });

    let onError: (err: NodeJS.ErrnoException) => void;
    const streamError = new Promise<never>((_, reject) => {
      onError = (err: NodeJS.ErrnoException) => {
        void upload.abort();
        reject(err);
      };
      stream.once("error", onError);
    });

    try {
      await Promise.race([upload.done(), streamError]);
    } finally {
      stream.off("error", onError!);
    }
  }

  async getStream(key: string): Promise<{
    stream: Readable;
    contentType?: string;
    contentLength?: number;
  }> {
    // stream file
    const result = await this.client.send(
      new GetObjectCommand({
        Bucket: this.bucket,
        Key: key,
      })
    );

    if (!result.Body || !(result.Body instanceof Readable)) {
      throw new Error("Failed to retrieve file");
    }

    return {
      stream: result.Body,
      contentType: result.ContentType,
      contentLength: result.ContentLength,
    };
  }

  async delete(key: string): Promise<void> {
    // Delete a file
    await this.client.send(
      new DeleteObjectCommand({
        Bucket: this.bucket,
        Key: key,
      })
    );
  }

  // Close SDK connections during application shutdown
  onModuleDestroy() {
    this.client.destroy();
  }
}
