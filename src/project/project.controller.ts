import { Controller, Delete, Get, Patch, Post, UseGuards } from "@nestjs/common";

import { AuthGuard } from "@/auth/auth.guard.js";
import { ZodBody, ZodParam, ZodQuery } from "@/common/validation/index.js";
import { ProjectService } from "./project.service.js";
import { type CreateProjectDto, createProjectSchema } from "./dto/create-project.dto.js";
import { type IdDto, idSchema } from "./dto/common.dto.js";
import { type GetProjectDto, getProjectSchema } from "./dto/get-project.dto.js";

@Controller("projects")
export class ProjectController {
  constructor(private readonly projectService: ProjectService) {}

  @Post()
  @UseGuards(AuthGuard)
  async create(@ZodBody(createProjectSchema) body: CreateProjectDto) {
    return await this.projectService.create(body);
  }

  @Get()
  async getAll(@ZodQuery(getProjectSchema) query: GetProjectDto) {
    return await this.projectService.getAll(query);
  }

  @Get(":id")
  async getOne(@ZodParam(idSchema) id: IdDto) {
    return await this.projectService.getOne(id);
  }

  @Patch(":id")
  @UseGuards(AuthGuard)
  async update(
    @ZodParam(idSchema) id: IdDto,
    @ZodBody(createProjectSchema) body: CreateProjectDto
  ) {
    return await this.projectService.update(id, body);
  }

  @Delete(":id")
  @UseGuards(AuthGuard)
  async delete(@ZodParam(idSchema) id: IdDto) {
    return await this.projectService.delete(id);
  }
}
