import { type NextRequest, NextResponse } from "next/server";
import { clearSession } from "@/lib/session-cookies";

// Só chega aqui quando a API recusa o token do cookie. Limpa a sessão e manda para o login.
export function GET(request: NextRequest) {
  const url = request.nextUrl.clone();
  url.pathname = "/login";
  url.search = "";
  const response = NextResponse.redirect(url);
  clearSession(response.cookies);
  return response;
}
