import { timingSafeEqual } from "node:crypto";

// Sem segredo configurado (desenvolvimento) tudo passa; /health fica aberto para o monitor da hospedagem.
export function bffAllows(secret: string | undefined, path: string, sent: string | string[] | undefined) {
  if (!secret || path === "/health") return true;
  const a = Buffer.from(typeof sent === "string" ? sent : "");
  const b = Buffer.from(secret);
  return a.length === b.length && timingSafeEqual(a, b);
}
