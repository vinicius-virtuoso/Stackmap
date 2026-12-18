import { ConflictException, Inject, Injectable, UnauthorizedException } from "@nestjs/common";
import type { UpdateProfileInput } from "@stackmap/shared";
import { eq } from "drizzle-orm";
import { uniqueViolationConstraint } from "../common/pg-error.js";
import { DB, type Db } from "../database/db.js";
import { users } from "../database/schema.js";
import { toPublicUser } from "./public-user.js";

@Injectable()
export class UsersService {
  constructor(@Inject(DB) private readonly db: Db) {}

  async me(userId: string) {
    const [user] = await this.db.select().from(users).where(eq(users.id, userId)).limit(1);
    // token válido de um usuário que não existe mais (conta apagada)
    if (!user) throw new UnauthorizedException();
    return toPublicUser(user);
  }

  async update(userId: string, input: UpdateProfileInput) {
    // sem nenhum campo o drizzle não tem o que atualizar
    if (Object.values(input).every((v) => v === undefined)) return this.me(userId);

    try {
      const [user] = await this.db.update(users).set(input).where(eq(users.id, userId)).returning();
      if (!user) throw new UnauthorizedException();
      return toPublicUser(user);
    } catch (error) {
      if (uniqueViolationConstraint(error)?.includes("slug")) {
        throw new ConflictException({ code: "slug_taken", message: "Este endereço de perfil já está em uso" });
      }
      throw error;
    }
  }
}
