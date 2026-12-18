import type { AuthSession } from "@stackmap/shared";

export const ACCESS_COOKIE = "sm_access";
export const REFRESH_COOKIE = "sm_refresh";

// Funciona com cookies() (Server Actions) e com NextResponse.cookies (proxy e route handlers)
type CookieJar = {
  set(name: string, value: string, options: Record<string, unknown>): unknown;
  delete(name: string): unknown;
};

const base = {
  httpOnly: true, // o JavaScript do navegador nunca enxerga os tokens
  sameSite: "lax",
  secure: process.env.NODE_ENV === "production",
  path: "/",
} as const;

// O cookie de acesso expira um pouco antes do JWT: ausência dele é o sinal para renovar,
// e evita mandar à API um token que está prestes a vencer.
const ACCESS_MARGIN_SECONDS = 30;

type SessionTokens = Pick<AuthSession, "accessToken" | "accessTokenExpiresIn" | "refreshToken" | "refreshTokenExpiresIn">;

export function applySession(jar: CookieJar, s: SessionTokens) {
  jar.set(ACCESS_COOKIE, s.accessToken, { ...base, maxAge: Math.max(s.accessTokenExpiresIn - ACCESS_MARGIN_SECONDS, 1) });
  jar.set(REFRESH_COOKIE, s.refreshToken, { ...base, maxAge: s.refreshTokenExpiresIn });
}

export function clearSession(jar: CookieJar) {
  jar.delete(ACCESS_COOKIE);
  jar.delete(REFRESH_COOKIE);
}

// Troca/adiciona cookies num header Cookie, para a renderização da mesma requisição já enxergar os tokens renovados
export function mergeCookieHeader(header: string | null, values: Record<string, string>) {
  const kept = (header ?? "").split(/;\s*/).filter((pair) => pair && !(pair.split("=")[0]! in values));
  return [...kept, ...Object.entries(values).map(([name, value]) => `${name}=${value}`)].join("; ");
}
