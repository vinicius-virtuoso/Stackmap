import { describe, expect, it } from "vitest";
import { loginSchema, registerSchema, slugSchema, updateUserTechSchema } from "./schemas";

describe("schemas", () => {
  it("normaliza o e-mail", () => {
    const r = loginSchema.parse({ email: "  Vini@Mail.COM ", password: "x" });
    expect(r.email).toBe("vini@mail.com");
  });

  it("rejeita senha curta no cadastro", () => {
    const r = registerSchema.safeParse({ name: "Vini", email: "a@b.com", password: "1234567" });
    expect(r.success).toBe(false);
  });

  it("atualização parcial de tech não inventa valores para campos ausentes", () => {
    expect(updateUserTechSchema.parse({})).toEqual({});
    expect(updateUserTechSchema.parse({ level: "basic" })).toEqual({ level: "basic" });
  });

  it("valida slug", () => {
    expect(slugSchema.safeParse("vini-virtuoso").success).toBe(true);
    expect(slugSchema.safeParse("Vini_V").success).toBe(false);
    expect(slugSchema.safeParse("ab").success).toBe(false);
  });
});