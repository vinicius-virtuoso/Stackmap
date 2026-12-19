import type { INestApplication } from "@nestjs/common";
import request from "supertest";
import type { Db } from "../database/db.js";
import { refreshTokens } from "../database/schema.js";
import { createTestApp, resetUsers } from "../testing/test-app.js";
import { TokenCleanupService } from "./token-cleanup.service.js";

const HOUR = 3_600_000;

describe("limpeza de sessões vencidas (integração)", () => {
  let app: INestApplication;
  let db: Db;

  beforeAll(async () => {
    ({ app, db } = await createTestApp());
  });
  afterAll(() => app.close());
  beforeEach(() => resetUsers(db));

  it("apaga só o que venceu há mais de um dia e preserva o resto", async () => {
    const res = await request(app.getHttpServer())
      .post("/auth/register")
      .send({ name: "Ana Souza", email: "ana@example.com", password: "senha-forte-123" })
      .expect(201);
    const userId = res.body.user.id as string;
    await db.delete(refreshTokens); // o cadastro já criou uma sessão válida; começa do zero

    const now = Date.now();
    const at = (ms: number) => new Date(now + ms);
    await db.insert(refreshTokens).values([
      { userId, tokenHash: "vencido-ha-2-dias", expiresAt: at(-48 * HOUR) },
      { userId, tokenHash: "vencido-e-revogado", expiresAt: at(-30 * HOUR), revokedAt: at(-40 * HOUR) },
      { userId, tokenHash: "vencido-ha-1-hora", expiresAt: at(-1 * HOUR) },
      { userId, tokenHash: "valido", expiresAt: at(24 * HOUR) },
      { userId, tokenHash: "revogado-mas-valido", expiresAt: at(24 * HOUR), revokedAt: at(-1 * HOUR) },
    ]);

    const removed = await app.get(TokenCleanupService).purge(new Date(now));
    expect(removed).toBe(2);

    const left = (await db.select({ hash: refreshTokens.tokenHash }).from(refreshTokens)).map((r) => r.hash).sort();
    expect(left).toEqual(["revogado-mas-valido", "valido", "vencido-ha-1-hora"]);
  });
});
