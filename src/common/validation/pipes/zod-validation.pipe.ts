import { BadRequestException, PipeTransform } from "@nestjs/common";
import { z } from "zod";

export class ZodValidationPipe<T> implements PipeTransform {
  constructor(private schema: z.ZodType<T>) {}

  transform(value: unknown): T {
    const result = this.schema.safeParse(value);

    if (!result.success) {
      const formattedError = result.error.issues.map((issue) => ({
        path: issue.path,
        message: issue.message,
      }));

      throw new BadRequestException({
        message: "Invalid input",
        error: JSON.stringify(formattedError),
      });
    }

    return result.data;
  }
}
