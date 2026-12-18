import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { env } from "../env.js";
import { seedTechnologies } from "./seed-technologies.js";
import * as schema from "./schema.js";

// Uso: pnpm --filter @stackmap/api db:seed (em produção: node dist/database/seed.js)
const pool = new Pool({ connectionString: env.DATABASE_URL });
try {
  const total = await seedTechnologies(drizzle(pool, { schema }));
  console.log(`Catálogo sincronizado: ${total} tecnologias`);
} finally {
  await pool.end();
}
