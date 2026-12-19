import type { PublicProfile } from "@stackmap/shared";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Logo } from "@/components/auth/auth-shell";
import { ProfileView } from "@/components/profile-view";
import { DashboardLink, SessionSwitch } from "@/components/session-switch";
import { apiFetch } from "@/lib/api";

export const metadata = { title: "Perfil · Stackmap" };

export default function ProfilePage({ params }: { params: Promise<{ slug: string }> }) {
  return (
    <>
      <header className="border-b">
        <div className="mx-auto flex h-16 w-full max-w-5xl items-center justify-between px-6">
          <Logo />
          <SessionSwitch
            guest={
              <Link href="/cadastro" className="text-sm underline underline-offset-4">
                Criar meu perfil
              </Link>
            }
            member={<DashboardLink plain className="text-sm underline underline-offset-4" />}
          />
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
  return <ProfileView profile={res.data} />;
}
