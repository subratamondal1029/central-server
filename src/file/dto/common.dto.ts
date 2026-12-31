import { z } from "zod";

export const idSchema = z.uuid();

export type IdDto = z.infer<typeof idSchema>;
