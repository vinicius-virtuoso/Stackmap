import { describe, expect, it } from "vitest";
import { resolveOrigin } from "./site-origin";

describe("resolveOrigin", () => {
  it("usa o domínio da hospedagem com https", () => {
    expect(resolveOrigin("stackmap.shardweb.app", null)).toEqual({ host: "stackmap.shardweb.app", origin: "https://stackmap.shardweb.app" });
    expect(resolveOrigin("stackmap.shardweb.app", "https")).toEqual({ host: "stackmap.shardweb.app", origin: "https://stackmap.shardweb.app" });
  });

  it("localhost sem cabeçalho de protocolo usa http, com a porta", () => {
    expect(resolveOrigin("localhost:3000", null)).toEqual({ host: "localhost:3000", origin: "http://localhost:3000" });
  });

  it("respeita o protocolo informado pelo proxy e pega o primeiro valor da lista", () => {
    expect(resolveOrigin("meu.dominio.com, interno:80", "https, http").origin).toBe("https://meu.dominio.com");
    expect(resolveOrigin("localhost:8080", "https").origin).toBe("https://localhost:8080");
  });

  it("host malformado cai no padrão local em vez de entrar na página", () => {
    expect(resolveOrigin('x"><script>', null).host).toBe("localhost:3000");
    expect(resolveOrigin(null, null).host).toBe("localhost:3000");
  });
});
