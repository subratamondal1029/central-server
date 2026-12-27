import { Injectable, NotFoundException } from "@nestjs/common";
import { DatabaseService } from "@/database/database.service.js";
import { CreateProjectDto } from "./dto/create-project.dto.js";
import { GetProjectDto } from "./dto/get-project.dto.js";
import { UpdateProjectDto } from "./dto/update-project.dto.js";
import { IdDto } from "./dto/common.dto.js";

@Injectable()
export class ProjectService {
  constructor(private readonly database: DatabaseService) {}

  async create(dto: CreateProjectDto) {
    const result = await this.database.projects.create({
      data: dto,
    });

    return { id: result.id };
  }

  async getOne(id: IdDto) {
    const result = await this.database.projects.findUnique({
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
    return await this.database.projects.findMany({
      where: {
        ...dto,
        tags: {
          hasSome: dto.tags,
        },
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
  }

  async update(id: IdDto, dto: UpdateProjectDto) {
    const result = await this.database.projects.update({
      where: {
        id,
      },
      data: dto,
    });

    return result;
  }

  async delete(id: IdDto): Promise<void> {
    await this.database.projects.delete({
      where: {
        id,
      },
    });
  }
}
