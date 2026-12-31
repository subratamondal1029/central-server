import { z } from "zod";

export const authCodeSchema = z.object({
  code: z.string().regex(/^\d{6}$/, "Code must be 6 digits"),
});

export type AuthCodeDto = z.infer<typeof authCodeSchema>;
