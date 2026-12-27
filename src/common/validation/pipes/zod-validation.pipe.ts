import { PipeTransform } from "@nestjs/common";
import { z } from "zod";
import { ErrorResponse } from "@/common/api-response.js";

export class ZodValidationPipe<T> implements PipeTransform {
  constructor(private schema: z.ZodType<T>) {}

  transform(value: unknown): T {
    const result = this.schema.safeParse(value);

    if (!result.success) {
      const formattedError = result.error.issues.map((issue) => ({
        path: issue.path,
        message: issue.message,
      }));

      throw new ErrorResponse(400, "Invalid input", JSON.stringify(formattedError));
    }

    return result.data;
  }
}
