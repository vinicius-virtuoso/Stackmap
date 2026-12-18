import { type PublicProfile, categories, levels } from "@stackmap/shared";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Logo } from "@/components/auth/auth-shell";
import { apiFetch } from "@/lib/api";
import { categoryLabel, levelLabel } from "@/lib/labels";

export const metadata = { title: "Perfil · Stackmap" };

export default function ProfilePage({ params }: { params: Promise<{ slug: string }> }) {
  return (
    <>
      <header className="border-b bg-background">
        <div className="mx-auto flex h-16 w-full max-w-3xl items-center justify-between px-6">
          <Logo />
          <Link href="/cadastro" className="text-sm text-primary underline-offset-4 hover:underline">
            Criar meu perfil
          </Link>
        </div>
      </header>
      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-10 p-6 py-12">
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
        <h1 className="text-4xl font-medium tracking-tight">{p.name}</h1>
        <p className="font-mono text-sm text-muted-foreground">stackmap.app/u/{p.slug}</p>
        {p.bio && <p className="max-w-prose">{p.bio}</p>}
      </div>

      {p.technologies.length === 0 ? (
        <p className="border border-dashed p-6 text-center text-muted-foreground">Nenhuma tecnologia no perfil ainda.</p>
      ) : (
        categories.map((c) => {
          const items = p.technologies.filter((t) => t.technology.category === c);
          if (items.length === 0) return null;
          return (
            <section key={c} aria-labelledby={`cat-${c}`} className="grid gap-3">
              <h2 id={`cat-${c}`} className="text-sm text-muted-foreground">
                {categoryLabel[c]}
              </h2>
              <ul className="border bg-card">
                {items.map((t) => (
                  <li key={t.technology.id} className="flex items-center gap-4 border-b px-4 py-3 last:border-b-0">
                    <span className="mr-auto font-medium">{t.technology.name}</span>
                    {t.yearsExperience > 0 && (
                      <span className="text-sm text-muted-foreground">
                        {t.yearsExperience} {t.yearsExperience === 1 ? "ano" : "anos"}
                      </span>
                    )}
                    <Level level={t.level} />
                  </li>
                ))}
              </ul>
            </section>
          );
        })
      )}
    </>
  );
}

// 4 segmentos; o texto fica ao lado, então a barra é decorativa
function Level({ level }: { level: (typeof levels)[number] }) {
  const filled = levels.indexOf(level) + 1;
  return (
    <span className="flex items-center gap-2 text-sm">
      <span className="flex gap-0.5" aria-hidden>
        {levels.map((l, i) => (
          <span key={l} className={`h-1.5 w-4 ${i < filled ? "bg-primary" : "bg-border"}`} />
        ))}
      </span>
      <span className="w-24">{levelLabel[level]}</span>
    </span>
  );
}
