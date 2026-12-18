import { Body, Controller, Delete, Get, HttpCode, Param, Patch, Post, Put, UseGuards } from "@nestjs/common";
import {
  type AddUserTechInput,
  type ReorderUserTechsInput,
  type UpdateUserTechInput,
  addUserTechSchema,
  reorderUserTechsSchema,
  updateUserTechSchema,
} from "@stackmap/shared";
import { z } from "zod";
import { AuthGuard, CurrentUser } from "../auth/auth.guard.js";
import { ZodPipe } from "../common/zod.pipe.js";
import { MeTechnologiesService } from "./me-technologies.service.js";

const idPipe = new ZodPipe(z.uuid());

@Controller("me/technologies")
@UseGuards(AuthGuard)
export class MeTechnologiesController {
  constructor(private readonly service: MeTechnologiesService) {}

  @Get()
  list(@CurrentUser() user: { id: string }) {
    return this.service.list(user.id);
  }

  @Post()
  add(@CurrentUser() user: { id: string }, @Body(new ZodPipe(addUserTechSchema)) body: AddUserTechInput) {
    return this.service.add(user.id, body);
  }

  // declarado antes de ":id" por clareza; os métodos HTTP já os separam
  @Put("order")
  reorder(@CurrentUser() user: { id: string }, @Body(new ZodPipe(reorderUserTechsSchema)) body: ReorderUserTechsInput) {
    return this.service.reorder(user.id, body.ids);
  }

  @Patch(":id")
  update(
    @CurrentUser() user: { id: string },
    @Param("id", idPipe) id: string,
    @Body(new ZodPipe(updateUserTechSchema)) body: UpdateUserTechInput,
  ) {
    return this.service.update(user.id, id, body);
  }

  @Delete(":id")
  @HttpCode(204)
  remove(@CurrentUser() user: { id: string }, @Param("id", idPipe) id: string) {
    return this.service.remove(user.id, id);
  }
}
