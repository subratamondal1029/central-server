import {
  Controller,
  Delete,
  Get,
  Header,
  HttpStatus,
  Patch,
  Post,
  Res,
  UseGuards,
} from "@nestjs/common";
import { Throttle } from "@nestjs/throttler";
import { RATE_LIMIT } from "@/config/configuration.js";
import type { Response } from "express";

import { AuthGuard } from "@/auth/auth.guard.js";
import { RawResponse } from "@/common/decorator/raw-response.decorator.js";
import { ZodBody, ZodParam, ZodQuery } from "@/common/validation/index.js";
import { ProjectService } from "./project.service.js";
import { type CreateProjectDto, createProjectSchema } from "./dto/create-project.dto.js";
import { type IdDto, idSchema } from "./dto/common.dto.js";
import { type GetProjectDto, getProjectSchema } from "./dto/get-project.dto.js";
import { type UpdateProjectDto, updateProjectSchema } from "./dto/update-project.dto.js";

@Controller("projects")
export class ProjectController {
  constructor(private readonly projectService: ProjectService) {}

  @Post()
  @UseGuards(AuthGuard)
  @Throttle({ default: { limit: RATE_LIMIT.protected, ttl: RATE_LIMIT.ttl } })
  async create(@ZodBody(createProjectSchema) body: CreateProjectDto) {
    return await this.projectService.create(body);
  }

  @Get()
  async getAll(@ZodQuery(getProjectSchema) query: GetProjectDto) {
    return await this.projectService.getAll(query);
  }

  @Get(":id")
  async getOne(@ZodParam(idSchema, "id") id: IdDto) {
    return await this.projectService.getOne(id);
  }

  @Patch(":id")
  @UseGuards(AuthGuard)
  @Throttle({ default: { limit: RATE_LIMIT.protected, ttl: RATE_LIMIT.ttl } })
  async update(
    @ZodParam(idSchema, "id") id: IdDto,
    @ZodBody(updateProjectSchema) body: UpdateProjectDto
  ) {
    return await this.projectService.update(id, body);
  }

  @Delete(":id")
  @UseGuards(AuthGuard)
  @Throttle({ default: { limit: RATE_LIMIT.protected, ttl: RATE_LIMIT.ttl } })
  async delete(@ZodParam(idSchema, "id") id: IdDto) {
    return await this.projectService.delete(id);
  }

  @Get(":id/api/specs/html")
  @Header("Content-Type", "text/html")
  async getSpecs(@ZodParam(idSchema, "id") id: IdDto) {
    return await this.projectService.getSpecs(id, "html");
  }

  @Get(":id/api/specs/json")
  @RawResponse()
  @Header("Content-Type", "application/json")
  async getSpecsJson(@ZodParam(idSchema, "id") id: IdDto) {
    return await this.projectService.getSpecs(id, "json");
  }

  @Get(":id/api/specs/yaml")
  @RawResponse()
  @Header("Content-Type", "application/yaml")
  async getSpecsYaml(@ZodParam(idSchema, "id") id: IdDto) {
    return await this.projectService.getSpecs(id, "yaml");
  }

  @Get(":id/doc")
  async getDoc(@ZodParam(idSchema, "id") id: IdDto, @Res() res: Response): Promise<void> {
    const docUrl = await this.projectService.getDoc(id);
    res.status(HttpStatus.FOUND).redirect(docUrl);
  }

  @Get(":id/live")
  async getLive(@ZodParam(idSchema, "id") id: IdDto, @Res() res: Response): Promise<void> {
    const liveUrl = await this.projectService.getLive(id);
    res.status(HttpStatus.FOUND).redirect(liveUrl);
  }

  @Get(":id/code")
  async getCode(@ZodParam(idSchema, "id") id: IdDto, @Res() res: Response): Promise<void> {
    const codeUrl = await this.projectService.getCode(id);
    res.status(HttpStatus.FOUND).redirect(codeUrl);
  }
}
