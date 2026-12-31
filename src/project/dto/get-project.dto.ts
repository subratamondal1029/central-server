import { ProjectProvider, ProjectType } from "@/generated/prisma/enums.js";
import { z } from "zod";
import { tagsQuerySchema, uppercaseEnumSchema } from "./common.dto.js";

export const getProjectSchema = z.object({
  type: uppercaseEnumSchema(ProjectType).optional(),
  provider: uppercaseEnumSchema(ProjectProvider).optional(),
  tags: tagsQuerySchema.optional(),
});

export type GetProjectDto = z.infer<typeof getProjectSchema>;
