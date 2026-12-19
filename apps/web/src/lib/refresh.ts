import type { AuthSession } from "@stackmap/shared";
import { API_URL, apiAuthHeader } from "./env";

export type RefreshResult =
  | { kind: "ok"; session: AuthSession }
  | { kind: "invalid" } // sessão acabou de vez: limpar os cookies
  | { kind: "transient" }; // falha passageira (API fora, renovação em curso): manter os cookies como estão

// Renovações simultâneas com o mesmo refresh token (várias requisições do mesmo navegador) dividem
// uma única chamada à API. Sem isso, a rotação com detecção de reuso trataria a segunda como reuso.
// O resultado bom fica guardado por alguns segundos para as requisições que chegam logo depois.
// shortcut: o cache é por processo; com várias instâncias do web, a API devolve "refresh_in_flight" (transient) e o próximo request resolve.
const inflight = new Map<string, Promise<RefreshResult>>();
const KEEP_MS = 10_000;

async function callRefresh(refreshToken: string, ip: string | null, doFetch: typeof fetch): Promise<RefreshResult> {
  try {
    const res = await doFetch(`${API_URL}/auth/refresh`, {
      method: "POST",
      headers: { "content-type": "application/json", ...apiAuthHeader(), ...(ip ? { "x-forwarded-for": ip } : {}) },
      body: JSON.stringify({ refreshToken }),
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
    if (res.ok) return { kind: "ok", session: (await res.json()) as AuthSession };

    const body = (await res.json().catch(() => null)) as { code?: string } | null;
    return body?.code === "invalid_refresh_token" ? { kind: "invalid" } : { kind: "transient" };
  } catch {
    return { kind: "transient" };
  }
}

export function refreshOnce(refreshToken: string, ip: string | null = null, doFetch: typeof fetch = fetch) {
  const existing = inflight.get(refreshToken);
  if (existing) return existing;

  const promise = callRefresh(refreshToken, ip, doFetch);
  inflight.set(refreshToken, promise);
  void promise.then((result) => {
    if (result.kind !== "ok") inflight.delete(refreshToken);
    else setTimeout(() => inflight.delete(refreshToken), KEEP_MS).unref();
  });
  return promise;
}
