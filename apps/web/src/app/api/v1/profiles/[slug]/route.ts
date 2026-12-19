import { proxyGet } from "@/lib/public-api";

export async function GET(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return proxyGet(request, `/profiles/${encodeURIComponent(slug)}`);
}
