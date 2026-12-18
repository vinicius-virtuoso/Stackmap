import type { INestApplication } from "@nestjs/common";
import request from "supertest";
import type { Db } from "../database/db.js";
import { createTestApp, resetUsers } from "../testing/test-app.js";

describe("perfil (integração)", () => {
  let app: INestApplication;
  let db: Db;
  const http = () => request(app.getHttpServer());

  beforeAll(async () => {
    ({ app, db } = await createTestApp());
  });
  afterAll(() => app.close());
  beforeEach(() => resetUsers(db));

  async function newUser(name: string, email: string) {
    const res = await http().post("/auth/register").send({ name, email, password: "senha-forte-123" }).expect(201);
    return { auth: `Bearer ${res.body.accessToken as string}`, slug: res.body.user.slug as string };
  }
  const patchMe = (auth: string, body: object) => http().patch("/me").set("Authorization", auth).send(body);

  describe("PATCH /me", () => {
    it("exige login", async () => {
      await http().patch("/me").send({ bio: "oi" }).expect(401);
    });

    it("atualiza só os campos enviados", async () => {
      const { auth } = await newUser("Ana Souza", "ana@example.com");
      const res = await patchMe(auth, { bio: "Dev full stack", slug: "ana-dev" }).expect(200);
      expect(res.body).toMatchObject({ name: "Ana Souza", bio: "Dev full stack", slug: "ana-dev" });

      const same = await patchMe(auth, {}).expect(200);
      expect(same.body).toMatchObject({ name: "Ana Souza", bio: "Dev full stack", slug: "ana-dev" });
    });

    it("recusa slug inválido (400) e slug de outra pessoa (409), mas aceita o próprio", async () => {
      const ana = await newUser("Ana Souza", "ana@example.com");
      const bia = await newUser("Bia Lima", "bia@example.com");

      await patchMe(ana.auth, { slug: "Slug Inválido!" }).expect(400);
      const taken = await patchMe(ana.auth, { slug: bia.slug }).expect(409);
      expect(taken.body.code).toBe("slug_taken");
      await patchMe(ana.auth, { slug: ana.slug }).expect(200);
    });
  });

  describe("GET /profiles/:slug", () => {
    it("mostra nome, bio e techs na ordem, sem login e sem dados privados", async () => {
      const { auth, slug } = await newUser("Ana Souza", "ana@example.com");
      await patchMe(auth, { bio: "Dev full stack" });
      const catalog = (await http().get("/technologies")).body as { id: string; slug: string }[];
      for (const tech of ["react", "nodejs"]) {
        await http()
          .post("/me/technologies")
          .set("Authorization", auth)
          .send({ technologyId: catalog.find((t) => t.slug === tech)!.id, level: "advanced", yearsExperience: 4 })
          .expect(201);
      }

      const res = await http().get(`/profiles/${slug}`).expect(200);
      expect(res.body).toMatchObject({ name: "Ana Souza", slug, bio: "Dev full stack" });
      expect(res.body.technologies.map((t: { technology: { slug: string } }) => t.technology.slug)).toEqual(["react", "nodejs"]);
      expect(res.body.technologies[0]).toMatchObject({ level: "advanced", yearsExperience: 4 });

      const text = JSON.stringify(res.body);
      expect(text).not.toContain("ana@example.com");
      expect(text).not.toContain("passwordHash");
      expect(res.body.id).toBeUndefined();
    });

    it("ignora maiúsculas no endereço", async () => {
      const { slug } = await newUser("Ana Souza", "ana@example.com");
      await http().get(`/profiles/${slug.toUpperCase()}`).expect(200);
    });

    it("perfil privado e perfil inexistente respondem exatamente igual (404)", async () => {
      const { auth, slug } = await newUser("Ana Souza", "ana@example.com");
      await patchMe(auth, { isPublic: false }).expect(200);

      const priv = await http().get(`/profiles/${slug}`).expect(404);
      const missing = await http().get("/profiles/ninguem-aqui").expect(404);
      expect(priv.body).toEqual(missing.body);
      expect(priv.body.code).toBe("profile_not_found");

      await patchMe(auth, { isPublic: true }).expect(200);
      await http().get(`/profiles/${slug}`).expect(200);
    });

    it("rejeita endereço com formato inválido", async () => {
      await http().get("/profiles/a").expect(400);
    });
  });
});
