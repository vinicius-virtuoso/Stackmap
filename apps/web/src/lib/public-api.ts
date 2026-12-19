import "server-only";
import { apiFetch } from "./api";

// Repassa um GET público da API interna. Só leitura e sem token: nada daqui expõe dado privado.
export async function proxyGet(request: Request, path: string): Promise<Response> {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? null;
  const res = await apiFetch<unknown>(path, { ip });
  const headers = { "access-control-allow-origin": "*" };
  return Response.json(res.ok ? res.data : res.error, { status: res.status, headers });
}
