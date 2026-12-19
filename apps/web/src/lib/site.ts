import "server-only";
import { headers } from "next/headers";
import { resolveOrigin } from "./site-origin";

// Lê os cabeçalhos da requisição: só pode ser usado atrás de <Suspense>.
export async function siteOrigin() {
  const h = await headers();
  return resolveOrigin(h.get("x-forwarded-host") ?? h.get("host"), h.get("x-forwarded-proto"));
}
