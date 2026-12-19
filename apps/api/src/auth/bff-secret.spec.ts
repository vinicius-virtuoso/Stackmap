import { bffAllows } from "./bff-secret.js";

describe("segredo do BFF", () => {
  const secret = "s".repeat(32);

  it("sem segredo configurado deixa passar", () => {
    expect(bffAllows(undefined, "/me", undefined)).toBe(true);
  });

  it("exige o segredo certo em tudo, menos em /health", () => {
    expect(bffAllows(secret, "/me", secret)).toBe(true);
    expect(bffAllows(secret, "/me", undefined)).toBe(false);
    expect(bffAllows(secret, "/me", "errado")).toBe(false);
    expect(bffAllows(secret, "/me", "s".repeat(31))).toBe(false);
    expect(bffAllows(secret, "/me", [secret])).toBe(false);
    expect(bffAllows(secret, "/health", undefined)).toBe(true);
  });
});
