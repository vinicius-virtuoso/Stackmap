import type { INestApplication } from "@nestjs/common";
import request from "supertest";
import { createTestApp } from "../testing/test-app.js";

describe("formato de erro (integração)", () => {
  let app: INestApplication;
  const http = () => request(app.getHttpServer());

  beforeAll(async () => {
    ({ app } = await createTestApp());
  });
  afterAll(() => app.close());

  it("401 sem token", async () => {
    const res = await http().get("/me").expect(401);
    expect(res.body).toEqual({ code: "unauthorized", message: "Unauthorized" });
  });

  it("404 em rota inexistente", async () => {
    const res = await http().get("/nao-existe").expect(404);
    expect(res.body.code).toBe("not_found");
  });

  it("400 de validação mantém os detalhes por campo", async () => {
    const res = await http().post("/auth/login").send({ email: "nao-e-email", password: "" }).expect(400);
    expect(res.body.code).toBe("validation_error");
    expect(res.body.details.fieldErrors).toHaveProperty("email");
  });

  it("400 para JSON malformado, no mesmo formato", async () => {
    const res = await http().post("/auth/login").set("Content-Type", "application/json").send("{quebrado").expect(400);
    expect(res.body.code).toBe("bad_request");
    expect(typeof res.body.message).toBe("string");
  });
});
