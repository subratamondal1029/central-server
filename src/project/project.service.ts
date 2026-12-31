import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from "@nestjs/common";
import { DatabaseService } from "@/database/database.service.js";
import { CreateProjectDto } from "./dto/create-project.dto.js";
import { GetProjectDto } from "./dto/get-project.dto.js";
import { UpdateProjectDto } from "./dto/update-project.dto.js";
import { IdDto } from "./dto/common.dto.js";

import { text } from "node:stream/consumers";
import { Prisma } from "@/generated/prisma/client.js";
import { FileService } from "@/file/file.service.js";

@Injectable()
export class ProjectService {
  constructor(
    private readonly database: DatabaseService,
    private readonly file: FileService
  ) {}

  private getSwaggerHtml(specs: string): string {
    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>API Documentation</title>
  <link rel="stylesheet" href="https://unpkg.com/swagger-ui-dist@5/swagger-ui.css" />
</head>
<body>
  <div id="swagger-ui"></div>
  <script src="https://unpkg.com/swagger-ui-dist@5/swagger-ui-bundle.js"></script>
  <script src="https://unpkg.com/swagger-ui-dist@5/swagger-ui-standalone-preset.js"></script>
  <script>
    window.onload = () => {
      window.ui = SwaggerUIBundle({
        spec: ${specs},
        dom_id: '#swagger-ui',
        deepLinking: true,
        presets: [
          SwaggerUIBundle.presets.apis,
          SwaggerUIStandalonePreset
        ],
        layout: 'StandaloneLayout'
      });
    };
  </script>
</body>
</html>`;
  }

  async create(dto: CreateProjectDto) {
    const result = await this.database.project.create({
      data: dto,
    });

    return { id: result.id };
  }

  async getOne(id: IdDto) {
    const result = await this.database.project.findUnique({
      where: {
        id,
      },
      include: {
        owner: {
          select: {
            name: true,
            email: true,
            phone: true,
            photo: true,
          },
        },
      },
      omit: {
        ownerId: true,
      },
    });

    if (!result) {
      throw new NotFoundException("Project not found");
    }

    return result;
  }

  async getAll(dto: GetProjectDto) {
    const where: Prisma.ProjectWhereInput = {};

    if (dto.type) where.type = dto.type;
    if (dto.provider) where.provider = dto.provider;

    if (dto.tags) {
      where.tags = {
        hasSome: dto.tags,
      };
    }

    return await this.database.project.findMany({
      where,
      include: {
        owner: {
          select: {
            name: true,
            email: true,
            phone: true,
            photo: true,
          },
        },
      },
      omit: {
        ownerId: true,
      },
    });
  }

  async update(id: IdDto, dto: UpdateProjectDto) {
    const project = await this.getOne(id);

    const fileIds = [];

    if (project.image && dto.image) fileIds.push(project.image);
    if (project.video && dto.video) fileIds.push(project.video);
    if (project.specs && dto.specs) fileIds.push(project.specs);

    // TODO: check user provided files then delete
    await this.file.deleteMany(fileIds);

    const result = await this.database.project.update({
      where: {
        id,
      },
      data: dto,
    });

    return result;
  }

  async delete(id: IdDto): Promise<void> {
    const project = await this.getOne(id);
    const fileIds: string[] = [];

    if (project.image) fileIds.push(project.image);
    if (project.video) fileIds.push(project.video);
    if (project.specs) fileIds.push(project.specs);

    await this.file.deleteMany(fileIds);

    await this.database.project.delete({
      where: {
        id,
      },
    });
  }

  async getSpecs(id: IdDto, resType: "yaml" | "json" | "html") {
    const project = await this.database.project.findUnique({
      where: {
        id,
        type: "SERVER",
      },
      select: {
        specs: true,
      },
    });

    if (!project || !project.specs) {
      throw new NotFoundException("Project specs not found");
    }

    const specsFile = await this.file.get(project.specs); //TODO: use relation here

    if (!specsFile.public) {
      throw new NotFoundException("Project specs file not found");
    }

    if (specsFile.isCached) {
      throw new InternalServerErrorException("Unexpected cached response");
    }

    if (specsFile.contentType) {
      if (resType === "yaml" && specsFile.contentType !== "application/yaml") {
        throw new BadRequestException("Invalid specs content type");
      }

      if (resType === "json" && specsFile.contentType !== "application/json") {
        throw new BadRequestException("Invalid specs content type");
      }
    }

    let specs: string;
    try {
      specs = await text(specsFile.body);
    } catch (error) {
      throw new InternalServerErrorException("Failed to read project specs", {
        cause: error,
      });
    }

    if (resType === "json") {
      try {
        const jsonSpecs = JSON.parse(specs);
        return jsonSpecs;
      } catch (error) {
        throw new InternalServerErrorException("Failed to parse project specs as JSON", {
          cause: error,
        });
      }
    } else if (resType === "yaml") {
      return specs;
    } else {
      return this.getSwaggerHtml(specs);
    }
  }

  async getDoc(id: IdDto) {
    const project = await this.database.project.findUnique({
      where: {
        id,
      },
      select: {
        doc: true,
      },
    });

    if (!project || !project.doc) {
      throw new NotFoundException("Project doc not found");
    }

    return project.doc;
  }

  async getLive(id: IdDto) {
    const project = await this.database.project.findUnique({
      where: {
        id,
      },
      select: {
        live: true,
      },
    });

    if (!project || !project.live) {
      throw new NotFoundException("Project live not found");
    }

    return project.live;
  }

  async getCode(id: IdDto) {
    const project = await this.database.project.findUnique({
      where: {
        id,
      },
      select: {
        code: true,
      },
    });

    if (!project || !project.code) {
      throw new NotFoundException("Project code not found");
    }

    return project.code;
  }
}
