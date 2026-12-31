import { Injectable, Logger } from "@nestjs/common";
import { DatabaseService } from "@/database/database.service.js";
import { IdDto } from "@/file/dto/common.dto.js";
import type { JobType } from "@prisma/generated/client.js";

// TODO: create real job process worker and only add job in database here

type JobPayload = Record<string, unknown>;

@Injectable()
export class JobService {
  private logger = new Logger(JobService.name);

  constructor(private readonly database: DatabaseService) {}

  // TODO: Implement image processing in worker
  private async processFile(id: IdDto): Promise<void> {
    try {
      await this.database.file.update({
        where: {
          id,
        },
        data: {
          ready: true,
        },
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      this.logger.error(`Error processing file job ${id}: ${message}`);
    }
  }

  async addJob(type: JobType, payload: JobPayload): Promise<void> {
    await this.database.job.create({
      data: {
        payload: JSON.stringify(payload),
        type,
      },
    });

    // NOTE: Temporary solution
    if (type === "FILE_PROCESSING" && typeof payload.fileId === "string") {
      void this.processFile(payload.fileId);
    }
  }
}
