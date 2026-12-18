import { Suspense } from "react";
import { Logo } from "@/components/auth/auth-shell";
import { ProfileForm } from "@/components/dashboard/profile-form";
import { TechsPanel } from "@/components/dashboard/techs-panel";
import { Button } from "@/components/ui/button";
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
        <h1 className="text-4xl font-medium tracking-tight">Olá, {user.name}</h1>
      </div>
      <section aria-labelledby="link-h" className="grid gap-3 border bg-card p-6">
        <h2 id="link-h" className="text-sm text-muted-foreground">
          Endereço do seu perfil público
        </h2>
        <p className="font-mono text-lg">
          stackmap.app/u/<span className="text-primary">{user.slug}</span>
        </p>
      </section>
      <section aria-labelledby="perfil-h" className="grid gap-4">
        <h2 id="perfil-h" className="text-2xl font-medium tracking-tight">
          Dados do perfil
        </h2>
        <ProfileForm user={user} />
      </section>
    </>
  );
}
