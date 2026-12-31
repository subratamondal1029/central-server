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
import { StorageService } from "@/storage/storage.service.js";

import { text } from "node:stream/consumers";
import { Prisma } from "@/generated/prisma/client.js";

@Injectable()
export class ProjectService {
  constructor(
    private readonly database: DatabaseService,
    private readonly storage: StorageService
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
    const result = await this.database.project.update({
      where: {
        id,
      },
      data: dto,
    });

    return result;
  }

  async delete(id: IdDto): Promise<void> {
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

    const specsStream = await this.storage.getStream(project.specs);

    if (specsStream.contentType) {
      if (resType === "yaml" && specsStream.contentType !== "application/yaml") {
        throw new BadRequestException("Invalid specs content type");
      }

      if (resType === "json" && specsStream.contentType !== "application/json") {
        throw new BadRequestException("Invalid specs content type");
      }
    }

    let specs: string;
    try {
      specs = await text(specsStream.stream);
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
