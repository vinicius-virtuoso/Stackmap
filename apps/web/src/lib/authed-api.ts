import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { type ApiResult, apiFetch } from "./api";
import { ACCESS_COOKIE } from "./session-cookies";

// Chamada à API em nome de quem está logado: só o cookie manda, o userId nunca vem do formulário.
// Sem cookie vai para o login; token recusado limpa a sessão.
export async function authedApi<T>(path: string, options: Omit<NonNullable<Parameters<typeof apiFetch>[1]>, "token"> = {}): Promise<ApiResult<T>> {
  const token = (await cookies()).get(ACCESS_COOKIE)?.value;
  if (!token) redirect("/login");
  const res = await apiFetch<T>(path, { ...options, token });
  if (!res.ok && res.status === 401) redirect("/session/expired");
  return res;
}
