import { ConflictException, Injectable, NotFoundException } from "@nestjs/common";
import { DatabaseService } from "@/database/database.service.js";
import { CreateOwnerDto } from "./dto/create-owner.dto.js";
import { IdDto } from "./dto/common.dto.js";
import { UpdateOwnerDto } from "./dto/update-owner.dto.js";
import { PrismaClientKnownRequestError } from "@/generated/prisma/internal/prismaNamespace.js";

@Injectable()
export class OwnerService {
  constructor(private readonly database: DatabaseService) {}

  async create(dto: CreateOwnerDto) {
    const existing = await this.database.owners.findUnique({
      where: {
        email: dto.email,
      },
      select: {
        id: true,
      },
    });

    if (existing) {
      throw new ConflictException("Owner with this email already exists");
    }

    return await this.database.owners.create({
      data: dto,
      select: {
        id: true,
      },
    });
  }

  async getOne(id: IdDto) {
    return await this.database.owners.findUnique({
      where: {
        id: id,
      },
      omit: {
        createdAt: true,
        updatedAt: true,
      },
    });
  }

  async getAll() {
    return await this.database.owners.findMany({
      omit: {
        createdAt: true,
        updatedAt: true,
      },
    });
  }

  async update(id: IdDto, dto: UpdateOwnerDto) {
    try {
      return await this.database.owners.update({
        where: {
          id: id,
        },
        data: dto,
        select: {
          id: true,
        },
      });
    } catch (error) {
      if (error instanceof PrismaClientKnownRequestError && error.code === "P2025") {
        throw new NotFoundException("Owner not found", { cause: error });
      } else throw error;
    }
  }

  async delete(id: IdDto) {
    try {
      await this.database.owners.delete({
        where: {
          id: id,
        },
      });
    } catch (error) {
      if (error instanceof PrismaClientKnownRequestError && error.code === "P2025") {
        throw new NotFoundException("Owner not found", { cause: error });
      } else throw error;
    }
  }
}
