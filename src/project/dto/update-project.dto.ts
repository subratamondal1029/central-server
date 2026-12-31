import { z } from "zod";
import { ProjectProvider, ProjectType } from "@prisma/generated/enums.js";
import { createProjectSchema } from "./create-project.dto.js";
import { uppercaseEnumSchema } from "./common.dto.js";

export const updateProjectSchema = createProjectSchema.partial().extend({
  type: uppercaseEnumSchema(ProjectType).optional(),
  tags: z.array(z.string().min(1).toLowerCase()).optional(),
  provider: uppercaseEnumSchema(ProjectProvider).optional(),
});

export type UpdateProjectDto = z.infer<typeof updateProjectSchema>;
