import { z } from "zod";
import { ProjectType, ProjectProvider } from "@prisma/generated/enums.js";
import { idSchema, uppercaseEnumSchema } from "./common.dto.js";

export const createProjectSchema = z.object({
  title: z.string().min(3).max(100),
  description: z.string().min(10).max(10000),
  image: z.string().min(1),
  video: z.string().min(1),
  type: uppercaseEnumSchema(ProjectType).default(ProjectType.OTHER),
  live: z.url().optional(),
  doc: z.url().optional(),
  code: z.url().optional(),
  specs: z.string().min(1),
  tags: z.array(z.string().min(1).toLowerCase()).default([]),
  provider: uppercaseEnumSchema(ProjectProvider).default(ProjectProvider.PERSONAL),
  ownerId: idSchema,
});

export type CreateProjectDto = z.infer<typeof createProjectSchema>;
