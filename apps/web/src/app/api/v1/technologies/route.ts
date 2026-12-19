import { proxyGet } from "@/lib/public-api";

export async function GET(request: Request) {
  const category = new URL(request.url).searchParams.get("category");
  return proxyGet(request, `/technologies${category ? `?category=${encodeURIComponent(category)}` : ""}`);
}
