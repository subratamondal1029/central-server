import { AuthGuard } from "@/auth/auth.guard.js";
import { ZodBody, ZodParam } from "@/common/validation/index.js";
import { Controller, Delete, Get, Patch, Post, UseGuards } from "@nestjs/common";
import { Throttle } from "@nestjs/throttler";
import { type CreateOwnerDto, createOwnerSchema } from "./dto/create-owner.dto.js";
import { type IdDto, idSchema } from "./dto/common.dto.js";
import { updateOwnerSchema, type UpdateOwnerDto } from "./dto/update-owner.dto.js";
import { OwnerService } from "./owner.service.js";

@Controller("projects/owners")
export class OwnerController {
  constructor(private readonly ownerService: OwnerService) {}

  @Post()
  @UseGuards(AuthGuard)
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  create(@ZodBody(createOwnerSchema) body: CreateOwnerDto) {
    return this.ownerService.create(body);
  }

  @Get()
  getAll() {
    return this.ownerService.getAll();
  }

  @Get(":id")
  getOne(@ZodParam(idSchema) id: IdDto) {
    return this.ownerService.getOne(id);
  }

  @Patch(":id")
  @UseGuards(AuthGuard)
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  update(@ZodParam(idSchema) id: IdDto, @ZodBody(updateOwnerSchema) body: UpdateOwnerDto) {
    return this.ownerService.update(id, body);
  }

  @Delete(":id")
  @UseGuards(AuthGuard)
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  delete(@ZodParam(idSchema) id: IdDto) {
    return this.ownerService.delete(id);
  }
}
