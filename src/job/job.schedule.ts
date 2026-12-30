import { DatabaseService } from "@/database/database.service.js";
import { File } from "@/generated/prisma/client.js";
import { StorageService } from "@/storage/storage.service.js";
import { Injectable, Logger } from "@nestjs/common";
import { Cron, CronExpression } from "@nestjs/schedule";

// TODO: Temporary solution for file cleanup. implement with a service worker.

@Injectable()
export class JobSchedule {
  private readonly logger = new Logger(JobSchedule.name);

  constructor(
    private readonly database: DatabaseService,
    private readonly storage: StorageService
  ) {}

  @Cron(CronExpression.EVERY_DAY_AT_3AM)
  async handleCron() {
    try {
      const files = await this.database.file.findMany({
        where: {
          deleted: true,
          ready: true,
        },
      });

      if (files.length === 0) {
        this.logger.log("No files to clean up");
        return;
      }

      await this.deleteFiles(files);
    } catch (error) {
      this.logger.error("Error occurred while executing cron job", error);
    }
  }

  private async deleteFiles(files: File[]) {
    const deleteFilePromises = files.map(async (file): Promise<string | null> => {
      try {
        await this.storage.delete(file.key);
        return file.id;
      } catch (error) {
        this.logger.error(`Error occurred while deleting file: ${file.key}`, error);
        return null;
      }
    });

    const result = await Promise.allSettled(deleteFilePromises);

    const successFileIds = result
      .filter(
        (r): r is PromiseFulfilledResult<string> => r.status === "fulfilled" && r.value !== null
      )
      .map((r) => r.value);

    if (successFileIds.length === 0) {
      this.logger.log("No files to delete");
      return;
    }

    await this.database.file.deleteMany({
      where: {
        id: {
          in: successFileIds,
        },
      },
    });
  }
}
