import { z } from "zod";

export const idSchema = z.string().min(1).transform(Number).pipe(z.number().int().positive());

export type IdDto = z.infer<typeof idSchema>;
