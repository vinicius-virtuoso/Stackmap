import { Controller, Get, Inject, Query } from "@nestjs/common";
import { type TechnologiesQuery, technologiesQuerySchema } from "@stackmap/shared";
import { asc, eq } from "drizzle-orm";
import { ZodPipe } from "../common/zod.pipe.js";
import { DB, type Db } from "../database/db.js";
import { technologies } from "../database/schema.js";

// Catálogo público e somente leitura: o usuário escolhe daqui, não digita texto livre
@Controller("technologies")
export class TechnologiesController {
  constructor(@Inject(DB) private readonly db: Db) {}

  @Get()
  list(@Query(new ZodPipe(technologiesQuerySchema)) query: TechnologiesQuery) {
    return this.db
      .select()
      .from(technologies)
      .where(query.category ? eq(technologies.category, query.category) : undefined)
      .orderBy(asc(technologies.category), asc(technologies.name));
  }
}
