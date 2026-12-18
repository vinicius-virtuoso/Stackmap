import type { INestApplication } from "@nestjs/common";
import { eq, sql } from "drizzle-orm";
import request from "supertest";
import type { Db } from "../database/db.js";
import { refreshTokens } from "../database/schema.js";
import { createTestApp, resetUsers } from "../testing/test-app.js";
import { hashToken } from "./tokens.js";

const creds = { name: "Vinícius Virtuoso", email: "vini@example.com", password: "senha-forte-123" };

describe("auth (integração)", () => {
  let app: INestApplication;
  let db: Db;
  const http = () => request(app.getHttpServer());
  const register = (body: object = creds) => http().post("/auth/register").send(body);
  const refresh = (refreshToken: string) => http().post("/auth/refresh").send({ refreshToken });

  beforeAll(async () => {
    ({ app, db } = await createTestApp());
  });

  afterAll(() => app.close());

  beforeEach(() => resetUsers(db));

  describe("cadastro", () => {
    it("cria a conta, devolve tokens e nunca o hash da senha", async () => {
      const res = await register().expect(201);
      expect(res.body.user).toMatchObject({ email: creds.email, name: creds.name, slug: "vinicius-virtuoso" });
      expect(JSON.stringify(res.body)).not.toContain("passwordHash");
      expect(res.body.accessToken).toEqual(expect.any(String));
      expect(res.body.refreshToken).toEqual(expect.any(String));
    });

    it("rejeita e-mail repetido com 409", async () => {
      await register().expect(201);
      const res = await register({ ...creds, name: "Outra Pessoa" }).expect(409);
      expect(res.body.code).toBe("email_taken");
    });

    it("dá um slug diferente quando o nome já existe", async () => {
      await register().expect(201);
      const res = await register({ ...creds, email: "outro@example.com" }).expect(201);
      expect(res.body.user.slug).toMatch(/^vinicius-virtuoso-[0-9a-f]{4}$/);
    });

    it("valida a entrada com 400", async () => {
      const res = await register({ ...creds, password: "curta" }).expect(400);
      expect(res.body.code).toBe("validation_error");
    });
  });

  describe("/me", () => {
    it("devolve o usuário com um access token válido", async () => {
      const { body } = await register();
      const res = await http().get("/me").set("Authorization", `Bearer ${body.accessToken}`).expect(200);
      expect(res.body.email).toBe(creds.email);
    });

    it("recusa sem token ou com token inválido", async () => {
      await http().get("/me").expect(401);
      await http().get("/me").set("Authorization", "Bearer lixo").expect(401);
    });
  });

  describe("login", () => {
    it("entra com as credenciais corretas", async () => {
      await register();
      const res = await http().post("/auth/login").send({ email: "VINI@example.com ", password: creds.password }).expect(200);
      expect(res.body.accessToken).toEqual(expect.any(String));
    });

    it("responde igual para senha errada e e-mail inexistente", async () => {
      await register();
      const wrongPassword = await http().post("/auth/login").send({ email: creds.email, password: "errada-errada" }).expect(401);
      const unknownEmail = await http().post("/auth/login").send({ email: "nao@existe.com", password: "errada-errada" }).expect(401);
      expect(wrongPassword.body).toEqual(unknownEmail.body);
      expect(wrongPassword.body.code).toBe("invalid_credentials");
    });
  });

  describe("refresh", () => {
    it("rotaciona: o token novo funciona e o antigo é recusado logo em seguida", async () => {
      const { body: first } = await register();
      const second = await refresh(first.refreshToken).expect(200);
      expect(second.body.refreshToken).not.toBe(first.refreshToken);
      await http().get("/me").set("Authorization", `Bearer ${second.body.accessToken}`).expect(200);

      // dentro da janela de tolerância: recusa sem derrubar a sessão nova
      const retry = await refresh(first.refreshToken).expect(401);
      expect(retry.body.code).toBe("refresh_in_flight");
      await refresh(second.body.refreshToken).expect(200);
    });

    it("com duas renovações simultâneas do mesmo token, só uma vence", async () => {
      const { body } = await register();
      const results = await Promise.all([refresh(body.refreshToken), refresh(body.refreshToken)]);
      expect(results.map((r) => r.status).sort()).toEqual([200, 401]);
    });

    it("reuso de token antigo fora da janela derruba todas as sessões", async () => {
      const { body: first } = await register();
      const second = await refresh(first.refreshToken).expect(200);

      // envelhece a revogação para fora da janela de tolerância
      await db
        .update(refreshTokens)
        .set({ revokedAt: sql`now() - interval '1 minute'` })
        .where(eq(refreshTokens.tokenHash, hashToken(first.refreshToken)));

      const reuse = await refresh(first.refreshToken).expect(401);
      expect(reuse.body.code).toBe("invalid_refresh_token");
      // o token legítimo mais novo também foi revogado
      await refresh(second.body.refreshToken).expect(401);
    });

    it("recusa token expirado e token desconhecido", async () => {
      const { body } = await register();
      await db
        .update(refreshTokens)
        .set({ expiresAt: sql`now() - interval '1 minute'` })
        .where(eq(refreshTokens.tokenHash, hashToken(body.refreshToken)));
      await refresh(body.refreshToken).expect(401);
      await refresh("inventado").expect(401);
    });
  });

  describe("logout", () => {
    it("revoga o refresh token e é idempotente", async () => {
      const { body } = await register();
      await http().post("/auth/logout").send({ refreshToken: body.refreshToken }).expect(204);
      await http().post("/auth/logout").send({ refreshToken: body.refreshToken }).expect(204);
      await refresh(body.refreshToken).expect(401);
    });
  });
});
