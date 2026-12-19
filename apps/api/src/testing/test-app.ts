import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import type { INestApplication } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import { sql } from "drizzle-orm";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { DB, type Db } from "../database/db.js";
import { seedTechnologies } from "../database/seed-technologies.js";

// Apoio dos testes de integração (PostgreSQL real): docker compose --profile test up -d db-test
export async function createTestApp(): Promise<{ app: INestApplication; db: Db }> {
  process.env.DATABASE_URL =
    process.env.TEST_DATABASE_URL ?? "postgres://stackmap:stackmap@localhost:5434/stackmap_test";
  process.env.JWT_ACCESS_SECRET ??= "segredo-de-teste-segredo-de-teste-123456";
  process.env.AUTH_RATE_LIMIT = "1000";
  process.env.AVATARS_DIR ??= join(tmpdir(), "stackmap-test-avatars");

  // os testes apagam tabelas: nunca rodar contra um banco que não seja de teste
  if (!new URL(process.env.DATABASE_URL).pathname.endsWith("_test")) {
    throw new Error("DATABASE_URL de teste deve apontar para um banco terminado em _test");
  }

  // import dinâmico: o env.ts lê as variáveis acima ao ser carregado
  const { AppModule } = await import("../app.module.js");
  const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
  const app = moduleRef.createNestApplication();
  await app.init();

  const db = app.get<Db>(DB);
  await migrate(db, { migrationsFolder: resolve(process.cwd(), "drizzle") });
  await seedTechnologies(db);
  return { app, db };
}

// o catálogo de techs fica; só os dados de usuário são apagados
export const resetUsers = (db: Db) => db.execute(sql`truncate table users restart identity cascade`);
