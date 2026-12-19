import type { PublicProfile } from "@stackmap/shared";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Logo } from "@/components/auth/auth-shell";
import { LevelLegend, TechTile, TileGrid } from "@/components/tech-tile";
import { apiFetch } from "@/lib/api";

export const metadata = { title: "Perfil · Stackmap" };

export default function ProfilePage({ params }: { params: Promise<{ slug: string }> }) {
  return (
    <>
      <header className="border-b">
        <div className="mx-auto flex h-16 w-full max-w-5xl items-center justify-between px-6">
          <Logo />
          <Link href="/cadastro" className="text-sm underline underline-offset-4">
            Criar meu perfil
          </Link>
        </div>
      </header>
      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-10 p-6 py-12">
        <Suspense fallback={<p role="status">Carregando…</p>}>
          <Profile params={params} />
        </Suspense>
      </main>
    </>
  );
}

async function Profile({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const res = await apiFetch<PublicProfile>(`/profiles/${encodeURIComponent(slug)}`);
  // 404 (inexistente ou privado) e slug inválido (400) caem na mesma página
  if (!res.ok && (res.status === 404 || res.status === 400)) notFound();
  if (!res.ok) throw new Error(`API indisponível (${res.status})`);
  const p = res.data;

  return (
    <>
      <div className="grid gap-3">
        <h1 className="display text-[clamp(2.25rem,6vw,4rem)]">{p.name}</h1>
        <p className="font-mono text-sm text-muted-foreground">stackmap.app/u/{p.slug}</p>
        {p.bio && <p className="max-w-prose text-lg">{p.bio}</p>}
      </div>

      {p.technologies.length === 0 ? (
        <p className="border border-dashed p-6 text-center text-muted-foreground">Nenhuma tecnologia no perfil ainda.</p>
      ) : (
        <>
          <TileGrid intro large>
            {p.technologies.map((t, i) => (
              <TechTile
                key={t.technology.id}
                name={t.technology.name}
                category={t.technology.category}
                level={t.level}
                years={t.yearsExperience}
                index={i}
              />
            ))}
          </TileGrid>
          <LevelLegend />
        </>
      )}
    </>
  );
}
