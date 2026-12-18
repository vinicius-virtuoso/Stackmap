import { BadRequestException, ConflictException, Inject, Injectable, NotFoundException } from "@nestjs/common";
import type { AddUserTechInput, UpdateUserTechInput } from "@stackmap/shared";
import { and, asc, eq, sql } from "drizzle-orm";
import { isForeignKeyViolation, uniqueViolationConstraint } from "../common/pg-error.js";
import { DB, type Db } from "../database/db.js";
import { technologies, userTechnologies } from "../database/schema.js";

const view = {
  id: userTechnologies.id,
  level: userTechnologies.level,
  yearsExperience: userTechnologies.yearsExperience,
  position: userTechnologies.position,
  technology: {
    id: technologies.id,
    name: technologies.name,
    slug: technologies.slug,
    category: technologies.category,
    icon: technologies.icon,
  },
};

const notFound = () => new NotFoundException({ code: "user_technology_not_found", message: "Tecnologia não encontrada" });

@Injectable()
export class MeTechnologiesService {
  constructor(@Inject(DB) private readonly db: Db) {}

  list(userId: string) {
    return this.db
      .select(view)
      .from(userTechnologies)
      .innerJoin(technologies, eq(technologies.id, userTechnologies.technologyId))
      .where(eq(userTechnologies.userId, userId))
      .orderBy(asc(userTechnologies.position), asc(technologies.name));
  }

  // Sempre filtra por userId: um usuário nunca enxerga nem altera item de outro
  private async getOne(userId: string, id: string) {
    const [row] = await this.db
      .select(view)
      .from(userTechnologies)
      .innerJoin(technologies, eq(technologies.id, userTechnologies.technologyId))
      .where(and(eq(userTechnologies.id, id), eq(userTechnologies.userId, userId)));
    if (!row) throw notFound();
    return row;
  }

  async add(userId: string, input: AddUserTechInput) {
    const [{ next }] = await this.db
      .select({ next: sql<number>`coalesce(max(${userTechnologies.position}), -1) + 1` })
      .from(userTechnologies)
      .where(eq(userTechnologies.userId, userId));

    try {
      const [created] = await this.db
        .insert(userTechnologies)
        .values({ userId, ...input, position: next })
        .returning({ id: userTechnologies.id });
      return this.getOne(userId, created!.id);
    } catch (error) {
      if (uniqueViolationConstraint(error) !== null) {
        throw new ConflictException({ code: "tech_already_added", message: "Você já adicionou esta tecnologia" });
      }
      if (isForeignKeyViolation(error)) {
        throw new NotFoundException({ code: "technology_not_found", message: "Tecnologia não existe no catálogo" });
      }
      throw error;
    }
  }

  async update(userId: string, id: string, input: UpdateUserTechInput) {
    // sem nenhum campo o drizzle não tem o que atualizar
    if (Object.values(input).every((v) => v === undefined)) return this.getOne(userId, id);

    const updated = await this.db
      .update(userTechnologies)
      .set(input)
      .where(and(eq(userTechnologies.id, id), eq(userTechnologies.userId, userId)))
      .returning({ id: userTechnologies.id });
    if (updated.length === 0) throw notFound();
    return this.getOne(userId, id);
  }

  async remove(userId: string, id: string) {
    const deleted = await this.db
      .delete(userTechnologies)
      .where(and(eq(userTechnologies.id, id), eq(userTechnologies.userId, userId)))
      .returning({ id: userTechnologies.id });
    if (deleted.length === 0) throw notFound();
  }

  async reorder(userId: string, ids: string[]) {
    await this.db.transaction(async (tx) => {
      // trava as linhas do usuário: um reordenar não corre junto com outro
      const current = await tx
        .select({ id: userTechnologies.id })
        .from(userTechnologies)
        .where(eq(userTechnologies.userId, userId))
        .for("update");

      const owned = new Set(current.map((r) => r.id));
      if (ids.length !== owned.size || !ids.every((id) => owned.has(id))) {
        throw new BadRequestException({
          code: "invalid_order",
          message: "A lista precisa conter exatamente as suas tecnologias, sem repetir",
        });
      }

      for (const [position, id] of ids.entries()) {
        await tx
          .update(userTechnologies)
          .set({ position })
          .where(and(eq(userTechnologies.id, id), eq(userTechnologies.userId, userId)));
      }
    });
    return this.list(userId);
  }
}
