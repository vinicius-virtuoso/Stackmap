import { resolve } from "node:path";
import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { Pool } from "pg";
import { env } from "../env.js";
import { seedTechnologies } from "./seed-technologies.js";
import * as schema from "./schema.js";

// Roda no deploy, antes da API: aplica as migrações pendentes e sincroniza o catálogo (os dois são idempotentes).
// Uso: node dist/database/migrate.js, com cwd em apps/api (a pasta drizzle/ fica ali).
const pool = new Pool({ connectionString: env.DATABASE_URL });
try {
  const db = drizzle(pool, { schema });
  await migrate(db, { migrationsFolder: resolve(process.cwd(), "drizzle") });
  console.log("Migrações aplicadas");
  console.log(`Catálogo sincronizado: ${await seedTechnologies(db)} tecnologias`);
} finally {
  await pool.end();
}
