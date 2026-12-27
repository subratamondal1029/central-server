import { Query } from "@nestjs/common";
import type { ZodType } from "zod";

import { ZodValidationPipe } from "../pipes/zod-validation.pipe.js";

/**
 * Parameter decorator that extracts and validates query parameters using a Zod schema.
 */
export const ZodQuery = <T>(schema: ZodType<T>) => Query(new ZodValidationPipe(schema));
