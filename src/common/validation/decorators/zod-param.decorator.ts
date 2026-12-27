import { Param } from "@nestjs/common";
import type { ZodType } from "zod";

import { ZodValidationPipe } from "../pipes/zod-validation.pipe.js";

/**
 * Parameter decorator that extracts and validates route parameters using a Zod schema.
 * Optionally accepts a parameter name to validate a single param.
 */
export const ZodParam = <T>(schema: ZodType<T>, key?: string) =>
  key ? Param(key, new ZodValidationPipe(schema)) : Param(new ZodValidationPipe(schema));
