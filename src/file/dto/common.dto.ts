import { z } from "zod";

export const idSchema = z.uuid();
export const keySchema = z.string();

export type IdDto = z.infer<typeof idSchema>;
export type KeyDto = z.infer<typeof keySchema>;
