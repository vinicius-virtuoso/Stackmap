import { sql } from "drizzle-orm";
import { catalog } from "./catalog.js";
import type { Db } from "./db.js";
import { technologies } from "./schema.js";

// Idempotente: pode rodar a cada deploy; atualiza nome, categoria e ícone pelo slug
export async function seedTechnologies(db: Pick<Db, "insert">) {
  await db
    .insert(technologies)
    .values(catalog)
    .onConflictDoUpdate({
      target: technologies.slug,
      set: {
        name: sql`excluded.name`,
        category: sql`excluded.category`,
        icon: sql`excluded.icon`,
      },
    });
  return catalog.length;
}
