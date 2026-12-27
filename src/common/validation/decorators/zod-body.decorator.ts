import { Body } from "@nestjs/common";
import type { ZodType } from "zod";

import { ZodValidationPipe } from "../pipes/zod-validation.pipe.js";

/**
 * Parameter decorator that extracts and validates the request body using a Zod schema.
 */
export const ZodBody = <T>(schema: ZodType<T>) => Body(new ZodValidationPipe(schema));
