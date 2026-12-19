import type { INestApplication } from "@nestjs/common";
import sharp from "sharp";
import request from "supertest";
import type { Db } from "../database/db.js";
import { createTestApp, resetUsers } from "../testing/test-app.js";

describe("foto de perfil (integração)", () => {
  let app: INestApplication;
  let db: Db;
  const http = () => request(app.getHttpServer());

  beforeAll(async () => {
    ({ app, db } = await createTestApp());
  });
  afterAll(() => app.close());
  beforeEach(() => resetUsers(db));

  async function newUser() {
    const res = await http().post("/auth/register").send({ name: "Ana Souza", email: "ana@example.com", password: "senha-forte-123" }).expect(201);
    return { auth: `Bearer ${res.body.accessToken as string}`, slug: res.body.user.slug as string };
  }
  const png = (width = 600, height = 300) =>
    sharp({ create: { width, height, channels: 3, background: "#ff7a59" } }).png().toBuffer();
  const upload = (auth: string, body: Buffer, type = "image/png") =>
    http().put("/me/avatar").set("Authorization", auth).set("Content-Type", type).send(body);

  it("exige login para enviar e para remover", async () => {
    await http().put("/me/avatar").set("Content-Type", "image/png").send(await png()).expect(401);
    await http().delete("/me/avatar").expect(401);
  });

  it("recorta em 256x256 WebP, serve o arquivo e mostra a foto no perfil público", async () => {
    const { auth, slug } = await newUser();
    const res = await upload(auth, await png()).expect(200);
    expect(res.body.avatarUrl).toMatch(/^\/avatars\/[0-9a-f-]{36}-\d+\.webp$/);

    const file = await http().get(res.body.avatarUrl).expect(200);
    expect(file.headers["content-type"]).toBe("image/webp");
    expect(file.headers["cache-control"]).toContain("immutable");
    const meta = await sharp(file.body as Buffer).metadata();
    expect([meta.format, meta.width, meta.height]).toEqual(["webp", 256, 256]);

    const profile = await http().get(`/profiles/${slug}`).expect(200);
    expect(profile.body.avatarUrl).toBe(res.body.avatarUrl);
  });

  it("trocar a foto apaga a anterior", async () => {
    const { auth } = await newUser();
    const first = (await upload(auth, await png()).expect(200)).body.avatarUrl as string;
    await new Promise((r) => setTimeout(r, 5)); // o nome leva o timestamp
    const second = (await upload(auth, await png(300, 300)).expect(200)).body.avatarUrl as string;
    expect(second).not.toBe(first);
    await http().get(first).expect(404);
    await http().get(second).expect(200);
  });

  it("recusa o que não é imagem aceita", async () => {
    const { auth } = await newUser();
    await upload(auth, Buffer.from("<svg xmlns='http://www.w3.org/2000/svg'/>"), "image/svg+xml").expect(415);
    await upload(auth, Buffer.from("isto não é uma imagem"), "image/png").expect(400);
    // GIF com Content-Type de PNG: o conteúdo é que vale
    const gif = await sharp({ create: { width: 4, height: 4, channels: 3, background: "#000" } }).gif().toBuffer();
    const res = await upload(auth, gif, "image/png").expect(400);
    expect(res.body.code).toBe("invalid_image");
  });

  it("recusa arquivo acima de 2 MB", async () => {
    const { auth } = await newUser();
    const res = await upload(auth, Buffer.alloc(2 * 1024 * 1024 + 1, 1)).expect(413);
    expect(res.body.code).toBe("payload_too_large");
  });

  it("remover apaga o arquivo e limpa o avatar", async () => {
    const { auth, slug } = await newUser();
    const url = (await upload(auth, await png()).expect(200)).body.avatarUrl as string;
    await http().delete("/me/avatar").set("Authorization", auth).expect(204);
    await http().get(url).expect(404);
    expect((await http().get(`/profiles/${slug}`).expect(200)).body.avatarUrl).toBeNull();
  });

  it("não serve nomes fora do padrão", async () => {
    await http().get("/avatars/..%2F..%2Fpackage.json").expect(404);
    await http().get("/avatars/qualquer.webp").expect(404);
  });
});
