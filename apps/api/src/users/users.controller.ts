import { Body, Controller, Get, Patch, UseGuards } from "@nestjs/common";
import { type UpdateProfileInput, updateProfileSchema } from "@stackmap/shared";
import { AuthGuard, CurrentUser } from "../auth/auth.guard.js";
import { ZodPipe } from "../common/zod.pipe.js";
import { UsersService } from "./users.service.js";

@Controller("me")
@UseGuards(AuthGuard)
export class UsersController {
  constructor(private readonly users: UsersService) {}

  @Get()
  me(@CurrentUser() user: { id: string }) {
    return this.users.me(user.id);
  }

  @Patch()
  update(@CurrentUser() user: { id: string }, @Body(new ZodPipe(updateProfileSchema)) body: UpdateProfileInput) {
    return this.users.update(user.id, body);
  }
}
