import Link from "next/link";
import { Suspense } from "react";
import { Logo } from "@/components/auth/auth-shell";
import { AvatarForm } from "@/components/dashboard/avatar-form";
import { SiteHost } from "@/components/site-host";
import { ProfileForm } from "@/components/dashboard/profile-form";
import { TechsPanel } from "@/components/dashboard/techs-panel";
import { Button, buttonVariants } from "@/components/ui/button";
import { logoutAction } from "@/lib/auth-actions";
import { requireUser } from "@/lib/session";

export const metadata = { title: "Painel · Stackmap" };

export default function DashboardPage() {
  return (
    <>
      <header className="border-b bg-background">
        <div className="mx-auto flex h-16 w-full max-w-5xl items-center justify-between px-6">
          <Logo />
          <form action={logoutAction}>
            <Button type="submit" variant="outline">
              Sair
            </Button>
          </form>
        </div>
      </header>
      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-8 p-6 py-12">
        <Suspense fallback={<p role="status">Carregando…</p>}>
          <Welcome />
          <TechsPanel />
        </Suspense>
      </main>
    </>
  );
}

// Lê a sessão em tempo de requisição, por isso fica atrás do Suspense
async function Welcome() {
  const user = await requireUser();
  return (
    <>
      <div className="grid gap-2">
        <h1 className="display text-4xl">Olá, {user.name}</h1>
      </div>
      <section aria-labelledby="link-h" className="grid gap-3 border bg-card p-6">
        <h2 id="link-h" className="text-sm text-muted-foreground">
          Endereço do seu perfil público
        </h2>
        <p className="font-mono text-lg">
          <Link href={`/u/${user.slug}`} className="underline-offset-4 hover:underline">
            <SiteHost />/u/<span className="text-primary">{user.slug}</span>
          </Link>
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <Link href="/dashboard/preview" className={buttonVariants({ variant: "outline", className: "max-sm:h-11" })}>
            Pré-visualizar perfil
          </Link>
          <span className="text-sm text-muted-foreground">
            {user.isPublic ? "Perfil público" : "Perfil privado: só você vê"}
          </span>
        </div>
      </section>
      <section aria-labelledby="perfil-h" className="grid gap-4">
        <h2 id="perfil-h" className="display text-2xl">
          Dados do perfil
        </h2>
        <AvatarForm key={user.avatarUrl ?? "sem-foto"} name={user.name} avatarUrl={user.avatarUrl} />
        <ProfileForm user={user} />
      </section>
    </>
  );
}
