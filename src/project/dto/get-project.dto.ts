import { ProjectProvider, ProjectType } from "@/generated/prisma/enums.js";
import { z } from "zod";

export const getProjectSchema = z.object({
  type: z.enum(ProjectType).optional(),
  provider: z.enum(ProjectProvider).optional(),
  tags: z.array(z.string().min(1)).optional(),
});

export type GetProjectDto = z.infer<typeof getProjectSchema>;
