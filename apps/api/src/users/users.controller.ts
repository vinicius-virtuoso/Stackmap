import { Controller, Get, Inject, UnauthorizedException, UseGuards } from "@nestjs/common";
import { eq } from "drizzle-orm";
import { AuthGuard, CurrentUser } from "../auth/auth.guard.js";
import { DB, type Db } from "../database/db.js";
import { users } from "../database/schema.js";
import { toPublicUser } from "./public-user.js";

@Controller("me")
@UseGuards(AuthGuard)
export class UsersController {
  constructor(@Inject(DB) private readonly db: Db) {}

  @Get()
  async me(@CurrentUser() current: { id: string }) {
    const [user] = await this.db.select().from(users).where(eq(users.id, current.id)).limit(1);
    // token válido de um usuário que não existe mais (conta apagada)
    if (!user) throw new UnauthorizedException();
    return toPublicUser(user);
  }
}
