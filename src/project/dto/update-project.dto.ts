import { z } from "zod";
import { createProjectSchema } from "./create-project.dto.js";

export const updateProjectSchema = createProjectSchema.partial();

export type UpdateProjectDto = z.infer<typeof updateProjectSchema>;
