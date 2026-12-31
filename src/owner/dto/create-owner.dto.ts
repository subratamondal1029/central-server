import { z } from "zod";

export const createOwnerSchema = z.object({
  name: z.string().min(3).max(100),
  email: z.email(),
  phone: z.e164().optional(),
  photo: z.uuid().optional(),
});

export type CreateOwnerDto = z.infer<typeof createOwnerSchema>;
