import { z } from "zod";
import { createOwnerSchema } from "./create-owner.dto.js";

export const updateOwnerSchema = createOwnerSchema.partial();
export type UpdateOwnerDto = z.infer<typeof updateOwnerSchema>;
