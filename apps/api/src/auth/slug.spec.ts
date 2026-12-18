import { slugSchema } from "@stackmap/shared";
import { slugCandidate, slugify } from "./slug.js";

describe("slug", () => {
  it("remove acentos e símbolos", () => {
    expect(slugify("Vinícius Virtuoso")).toBe("vinicius-virtuoso");
  });

  it("limita a 24 caracteres, sem hífen sobrando no final", () => {
    expect(slugify("Vinícius Eduardo Virtuoso")).toBe("vinicius-eduardo-virtuos");
    expect(slugify("Ana Maria Beatriz Silva Souza")).toBe("ana-maria-beatriz-silva");
  });

  it("usa um padrão quando o nome é curto demais", () => {
    expect(slugify("Jo")).toBe("user");
    expect(slugify("!!!")).toBe("user");
  });

  it("gera slugs que passam na validação do shared, mesmo com sufixo", () => {
    const base = slugify("Nome Muito Muito Muito Longo Mesmo Sim");
    expect(slugSchema.safeParse(base).success).toBe(true);
    expect(slugSchema.safeParse(slugCandidate(base, 1)).success).toBe(true);
  });
});
