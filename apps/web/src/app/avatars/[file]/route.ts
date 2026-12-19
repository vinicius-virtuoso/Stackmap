import { API_URL, apiAuthHeader } from "@/lib/env";

// mesmo padrão que a API aceita: <uuid>-<timestamp>.webp
const FILE = /^[0-9a-f-]{36}-\d{10,}\.webp$/;

// A API é interna; as fotos saem por aqui, com cache longo porque o nome muda a cada upload.
export async function GET(_request: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  if (!FILE.test(file)) return new Response(null, { status: 404 });

  const res = await fetch(`${API_URL}/avatars/${file}`, {
    headers: apiAuthHeader(),
    signal: AbortSignal.timeout(8000),
  }).catch(() => null);
  if (!res?.ok || !res.body) return new Response(null, { status: res?.status === 404 ? 404 : 502 });

  return new Response(res.body, {
    headers: {
      "content-type": "image/webp",
      "cache-control": "public, max-age=31536000, immutable",
      "x-content-type-options": "nosniff",
    },
  });
}
