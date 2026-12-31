import {
  Controller,
  Delete,
  Get,
  Header,
  HttpRedirectResponse,
  HttpStatus,
  Patch,
  Post,
  Redirect,
  UseGuards,
} from "@nestjs/common";
import { Throttle } from "@nestjs/throttler";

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
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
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
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  async update(
    @ZodParam(idSchema) id: IdDto,
    @ZodBody(createProjectSchema) body: CreateProjectDto
  ) {
    return await this.projectService.update(id, body);
  }

  @Delete(":id")
  @UseGuards(AuthGuard)
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  async delete(@ZodParam(idSchema) id: IdDto) {
    return await this.projectService.delete(id);
  }

  @Get(":id/api/specs/html")
  @Header("Content-Type", "text/html")
  async getSpecs(@ZodParam(idSchema) id: IdDto) {
    return await this.projectService.getSpecs(id, "html");
  }

  @Get(":id/api/specs/json")
  @Header("Content-Type", "application/json")
  async getSpecsJson(@ZodParam(idSchema) id: IdDto) {
    // TODO: handle the raw data transfer and skip the interceptor response wrapper for json
    return await this.projectService.getSpecs(id, "json");
  }

  @Get(":id/api/specs/yaml")
  @Header("Content-Type", "application/yaml")
  async getSpecsYaml(@ZodParam(idSchema) id: IdDto) {
    return await this.projectService.getSpecs(id, "yaml");
  }

  @Get(":id/doc")
  @Redirect()
  async getDoc(@ZodParam(idSchema) id: IdDto): Promise<HttpRedirectResponse> {
    const docUrl = await this.projectService.getDoc(id);
    return {
      url: docUrl,
      statusCode: HttpStatus.FOUND,
    };
  }

  @Get(":id/live")
  @Redirect()
  async getLive(@ZodParam(idSchema) id: IdDto): Promise<HttpRedirectResponse> {
    const liveUrl = await this.projectService.getLive(id);
    return {
      url: liveUrl,
      statusCode: HttpStatus.FOUND,
    };
  }

  @Get(":id/code")
  @Redirect()
  async getCode(@ZodParam(idSchema) id: IdDto): Promise<HttpRedirectResponse> {
    const codeUrl = await this.projectService.getCode(id);
    return {
      url: codeUrl,
      statusCode: HttpStatus.FOUND,
    };
  }
}
