import "server-only";
import type { PublicUser } from "@stackmap/shared";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { apiFetch } from "./api";
import { ACCESS_COOKIE } from "./session-cookies";

// Camada de acesso: toda página protegida chama isto. Lê o cookie, pergunta à API quem é e devolve um objeto enxuto.
// Precisa ficar dentro de <Suspense>: ler cookies() é acesso em tempo de requisição.
// Só olha se o cookie existe (o proxy já renovou se precisava); quem valida de verdade é a API
export async function hasSession(): Promise<boolean> {
  return Boolean((await cookies()).get(ACCESS_COOKIE)?.value);
}

export async function requireToken(): Promise<string> {
  const token = (await cookies()).get(ACCESS_COOKIE)?.value;
  if (!token) redirect("/login");
  return token;
}

export const requireUser =cache(async (): Promise<PublicUser> => {
  const token = (await cookies()).get(ACCESS_COOKIE)?.value;
  if (!token) redirect("/login");

  const res = await apiFetch<PublicUser>("/me", { token });
  if (res.ok) return res.data;
  // a API recusou um token que o cookie ainda dava como válido (conta apagada ou segredo trocado):
  // limpa a sessão, senão /login mandaria de volta para o dashboard em loop
  if (res.status === 401) redirect("/session/expired");
  // API fora do ar: erro de verdade (não redirecionar, senão /login e /dashboard se alternariam)
  throw new Error(`API indisponível (${res.status})`);
});
