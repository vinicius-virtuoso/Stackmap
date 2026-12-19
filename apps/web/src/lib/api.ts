import "server-only";
import type { ApiError } from "@stackmap/shared";
import { API_URL, apiAuthHeader } from "./env";

export type ApiResult<T> = { ok: true; status: number; data: T } | { ok: false; status: number; error: ApiError };

// `raw` envia bytes como estão (upload de foto); `body` envia JSON
type Options = { method?: string; body?: unknown; raw?: { bytes: Uint8Array<ArrayBuffer>; type: string }; token?: string; ip?: string | null };

// Cliente da API Nest, só para o servidor. Nunca lança: erro de rede vira { ok: false, status: 503 }.
export async function apiFetch<T>(path: string, { method = "GET", body, raw, token, ip }: Options = {}): Promise<ApiResult<T>> {
  try {
    const res = await fetch(`${API_URL}${path}`, {
      method,
      headers: {
        ...apiAuthHeader(),
        ...(raw ? { "content-type": raw.type } : body !== undefined ? { "content-type": "application/json" } : {}),
        ...(token ? { authorization: `Bearer ${token}` } : {}),
        // o rate limit da API é por IP: repassa o do visitante, senão todo mundo vira o IP do Next
        ...(ip ? { "x-forwarded-for": ip } : {}),
      },
      body: raw ? raw.bytes : body !== undefined ? JSON.stringify(body) : undefined,
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });

    if (res.status === 204) return { ok: true, status: 204, data: undefined as T };
    const json: unknown = await res.json().catch(() => null);
    if (res.ok) return { ok: true, status: res.status, data: json as T };

    const err = (json ?? {}) as Partial<ApiError>;
    return { ok: false, status: res.status, error: { code: err.code ?? "error", message: err.message ?? "Erro", details: err.details } };
  } catch {
    return {
      ok: false,
      status: 503,
      error: { code: "api_unavailable", message: "Serviço indisponível, tente de novo em instantes" },
    };
  }
}
