import type { PublicProfile, UserTech } from "@stackmap/shared";
import Link from "next/link";
import { Suspense } from "react";
import { ProfileView } from "@/components/profile-view";
import { buttonVariants } from "@/components/ui/button";
import { apiFetch } from "@/lib/api";
import { requireToken, requireUser } from "@/lib/session";

export const metadata = { title: "Pré-visualização · Stackmap" };

// Mostra o perfil salvo do próprio usuário com o mesmo componente da página pública,
// inclusive quando o perfil está privado (aí só o dono consegue ver esta página).
export default function PreviewPage() {
  return (
    <Suspense fallback={<p role="status" className="p-6">Carregando…</p>}>
      <Preview />
    </Suspense>
  );
}

async function Preview() {
  const user = await requireUser();
  const mine = await apiFetch<UserTech[]>("/me/technologies", { token: await requireToken() });
  if (!mine.ok) throw new Error(`API indisponível (${mine.status})`);

  const profile: PublicProfile = {
    name: user.name,
    slug: user.slug,
    bio: user.bio,
    avatarUrl: user.avatarUrl,
    technologies: mine.data,
  };

  return (
    <>
      <div className="border-b bg-secondary">
        <div className="mx-auto flex w-full max-w-5xl flex-wrap items-center justify-between gap-3 px-6 py-3 text-sm">
          <p>
            <strong className="font-medium">Pré-visualização.</strong>{" "}
            <span className="text-muted-foreground">
              {user.isPublic
                ? "Assim as pessoas veem o seu perfil publicado."
                : "O perfil está privado: só você vê esta página. Ative “Perfil público” no painel para publicar."}
            </span>
          </p>
          <Link href="/dashboard" className={buttonVariants({ variant: "outline", className: "max-sm:h-11" })}>
            Voltar ao painel
          </Link>
        </div>
      </div>
      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-10 p-6 py-12">
        <ProfileView profile={profile} />
      </main>
    </>
  );
}
