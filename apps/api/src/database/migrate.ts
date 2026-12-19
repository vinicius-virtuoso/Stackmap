import { fileURLToPath } from "node:url";
import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { Pool } from "pg";
import { env } from "../env.js";
import { seedTechnologies } from "./seed-technologies.js";
import * as schema from "./schema.js";

// Roda no deploy, antes da API: aplica as migrações pendentes e sincroniza o catálogo (os dois são idempotentes).
// Uso: node dist/database/migrate.js. A pasta drizzle/ fica ao lado de dist/, qualquer que seja o diretório atual.
const pool = new Pool({ connectionString: env.DATABASE_URL });
try {
  const db = drizzle(pool, { schema });
  await migrate(db, { migrationsFolder: fileURLToPath(new URL("../../drizzle", import.meta.url)) });
  console.log("Migrações aplicadas");
  console.log(`Catálogo sincronizado: ${await seedTechnologies(db)} tecnologias`);
} finally {
  await pool.end();
}
