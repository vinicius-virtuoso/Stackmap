import { describe, expect, it } from "vitest";
import { mergeCookieHeader } from "./session-cookies";

describe("mergeCookieHeader", () => {
  it("troca os cookies de sessão e preserva os demais", () => {
    const merged = mergeCookieHeader("tema=dark; sm_refresh=velho; sm_access=velho2", { sm_access: "novo", sm_refresh: "novo2" });
    expect(merged).toBe("tema=dark; sm_access=novo; sm_refresh=novo2");
  });

  it("funciona sem nenhum cookie anterior", () => {
    expect(mergeCookieHeader(null, { sm_access: "a" })).toBe("sm_access=a");
  });
});
