import { type NextRequest, NextResponse } from "next/server";
import { refreshOnce } from "./lib/refresh";
import { ACCESS_COOKIE, REFRESH_COOKIE, applySession, clearSession, mergeCookieHeader } from "./lib/session-cookies";

// Único ponto que renova a sessão. Só olha se os cookies existem; quem valida de verdade é a API.
export async function proxy(request: NextRequest) {
  let access = request.cookies.get(ACCESS_COOKIE)?.value;
  const refresh = request.cookies.get(REFRESH_COOKIE)?.value;
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? null;

  let renewed: Awaited<ReturnType<typeof refreshOnce>> | null = null;
  if (!access && refresh) {
    renewed = await refreshOnce(refresh, ip);
    if (renewed.kind === "ok") access = renewed.session.accessToken;
  }

  const authed = Boolean(access);
  const { pathname } = request.nextUrl;
  const redirectTo = (path: string) => {
    const url = request.nextUrl.clone();
    url.pathname = path;
    url.search = "";
    return NextResponse.redirect(url);
  };

  let response: NextResponse;
  if (pathname.startsWith("/dashboard") && !authed) {
    response = redirectTo("/login");
  } else if ((pathname === "/login" || pathname === "/cadastro") && authed) {
    response = redirectTo("/dashboard");
  } else if (renewed?.kind === "ok") {
    // a renderização desta mesma requisição já precisa enxergar os tokens novos
    const headers = new Headers(request.headers);
    headers.set(
      "cookie",
      mergeCookieHeader(headers.get("cookie"), {
        [ACCESS_COOKIE]: renewed.session.accessToken,
        [REFRESH_COOKIE]: renewed.session.refreshToken,
      }),
    );
    response = NextResponse.next({ request: { headers } });
  } else {
    response = NextResponse.next();
  }

  if (renewed?.kind === "ok") applySession(response.cookies, renewed.session);
  if (renewed?.kind === "invalid") clearSession(response.cookies);
  return response;
}

export const config = {
  // fora: arquivos estáticos e otimização de imagens
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\..*).*)"],
};
