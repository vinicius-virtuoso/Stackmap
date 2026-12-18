import { randomUUID } from "node:crypto";
import type { INestApplication } from "@nestjs/common";
import request from "supertest";
import type { Db } from "../database/db.js";
import { createTestApp, resetUsers } from "../testing/test-app.js";

describe("technologies e me/technologies (integração)", () => {
  let app: INestApplication;
  let db: Db;
  const http = () => request(app.getHttpServer());

  beforeAll(async () => {
    ({ app, db } = await createTestApp());
  });
  afterAll(() => app.close());
  beforeEach(() => resetUsers(db));

  async function newUser(email: string) {
    const res = await http().post("/auth/register").send({ name: "Pessoa Teste", email, password: "senha-forte-123" }).expect(201);
    return `Bearer ${res.body.accessToken as string}`;
  }
  const catalogId = async (slug: string) => {
    const res = await http().get("/technologies").expect(200);
    return (res.body as { id: string; slug: string }[]).find((t) => t.slug === slug)!.id;
  };
  const add = async (auth: string, slug: string, level = "basic") =>
    http().post("/me/technologies").set("Authorization", auth).send({ technologyId: await catalogId(slug), level });

  describe("catálogo", () => {
    it("lista tudo ou filtra por categoria, sem exigir login", async () => {
      const all = await http().get("/technologies").expect(200);
      expect(all.body.length).toBeGreaterThan(40);

      const dbs = await http().get("/technologies?category=database").expect(200);
      expect(dbs.body.length).toBeGreaterThan(0);
      expect(dbs.body.every((t: { category: string }) => t.category === "database")).toBe(true);
    });

    it("rejeita categoria inválida", async () => {
      await http().get("/technologies?category=culinaria").expect(400);
    });
  });

  describe("adicionar", () => {
    it("exige login", async () => {
      await http().get("/me/technologies").expect(401);
      await http().post("/me/technologies").send({}).expect(401);
    });

    it("adiciona com a posição seguinte e devolve a tecnologia embutida", async () => {
      const auth = await newUser("a@example.com");
      const first = await add(auth, "react", "advanced").then((r) => r.body);
      const second = await add(auth, "postgresql").then((r) => r.body);

      expect(first).toMatchObject({ level: "advanced", yearsExperience: 0, position: 0 });
      expect(first.technology).toMatchObject({ slug: "react", category: "frontend" });
      expect(second.position).toBe(1);
    });

    it("recusa tecnologia repetida (409), inexistente (404) e nível inválido (400)", async () => {
      const auth = await newUser("a@example.com");
      await add(auth, "react").then((r) => expect(r.status).toBe(201));

      const duplicate = await add(auth, "react");
      expect(duplicate.status).toBe(409);
      expect(duplicate.body.code).toBe("tech_already_added");

      const missing = await http()
        .post("/me/technologies")
        .set("Authorization", auth)
        .send({ technologyId: randomUUID(), level: "basic" });
      expect(missing.status).toBe(404);
      expect(missing.body.code).toBe("technology_not_found");

      await http()
        .post("/me/technologies")
        .set("Authorization", auth)
        .send({ technologyId: await catalogId("docker"), level: "mestre" })
        .expect(400);
    });
  });

  describe("listar", () => {
    it("devolve só as techs do próprio usuário, na ordem de posição", async () => {
      const a = await newUser("a@example.com");
      const b = await newUser("b@example.com");
      await add(a, "react");
      await add(a, "nodejs");
      await add(b, "docker");

      const list = await http().get("/me/technologies").set("Authorization", a).expect(200);
      expect(list.body.map((t: { technology: { slug: string } }) => t.technology.slug)).toEqual(["react", "nodejs"]);
    });
  });

  describe("atualizar", () => {
    it("altera nível e anos; corpo vazio não muda nada", async () => {
      const auth = await newUser("a@example.com");
      const { id } = (await add(auth, "react")).body;

      const updated = await http()
        .patch(`/me/technologies/${id}`)
        .set("Authorization", auth)
        .send({ level: "intermediate", yearsExperience: 3 })
        .expect(200);
      expect(updated.body).toMatchObject({ level: "intermediate", yearsExperience: 3 });

      // atualizar só o nível preserva os anos
      const onlyLevel = await http().patch(`/me/technologies/${id}`).set("Authorization", auth).send({ level: "advanced" }).expect(200);
      expect(onlyLevel.body).toMatchObject({ level: "advanced", yearsExperience: 3 });

      const same = await http().patch(`/me/technologies/${id}`).set("Authorization", auth).send({}).expect(200);
      expect(same.body).toMatchObject({ level: "advanced", yearsExperience: 3 });
    });

    it("não deixa mexer no item de outro usuário (404) e valida o id (400)", async () => {
      const a = await newUser("a@example.com");
      const b = await newUser("b@example.com");
      const { id } = (await add(a, "react")).body;

      await http().patch(`/me/technologies/${id}`).set("Authorization", b).send({ level: "basic" }).expect(404);
      await http().patch("/me/technologies/nao-e-uuid").set("Authorization", a).send({ level: "basic" }).expect(400);
    });
  });

  describe("remover", () => {
    it("remove o próprio item (204) e recusa o de outro usuário (404)", async () => {
      const a = await newUser("a@example.com");
      const b = await newUser("b@example.com");
      const { id } = (await add(a, "react")).body;

      await http().delete(`/me/technologies/${id}`).set("Authorization", b).expect(404);
      await http().delete(`/me/technologies/${id}`).set("Authorization", a).expect(204);
      const list = await http().get("/me/technologies").set("Authorization", a).expect(200);
      expect(list.body).toEqual([]);
      await http().delete(`/me/technologies/${id}`).set("Authorization", a).expect(404);
    });
  });

  describe("reordenar", () => {
    it("aplica a nova ordem", async () => {
      const auth = await newUser("a@example.com");
      const ids = [
        (await add(auth, "react")).body.id,
        (await add(auth, "nodejs")).body.id,
        (await add(auth, "docker")).body.id,
      ] as string[];

      const res = await http()
        .put("/me/technologies/order")
        .set("Authorization", auth)
        .send({ ids: [ids[2], ids[0], ids[1]] })
        .expect(200);
      expect(res.body.map((t: { id: string }) => t.id)).toEqual([ids[2], ids[0], ids[1]]);
      expect(res.body.map((t: { position: number }) => t.position)).toEqual([0, 1, 2]);
    });

    it("recusa lista incompleta, repetida ou com item de outro usuário (400)", async () => {
      const a = await newUser("a@example.com");
      const b = await newUser("b@example.com");
      const mine = (await add(a, "react")).body.id as string;
      const other = (await add(b, "docker")).body.id as string;
      await add(a, "nodejs");

      const put = (ids: string[]) => http().put("/me/technologies/order").set("Authorization", a).send({ ids });
      expect((await put([mine])).status).toBe(400);
      expect((await put([mine, mine])).status).toBe(400);
      const foreign = await put([mine, other]);
      expect(foreign.status).toBe(400);
      expect(foreign.body.code).toBe("invalid_order");
    });
  });
});
