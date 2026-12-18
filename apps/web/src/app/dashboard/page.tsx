import { Suspense } from "react";
import { Button } from "@/components/ui/button";
import { logoutAction } from "@/lib/auth-actions";
import { requireUser } from "@/lib/session";

export const metadata = { title: "Painel · Stackmap" };

export default function DashboardPage() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 p-6">
      <Suspense fallback={<p role="status">Carregando…</p>}>
        <Welcome />
      </Suspense>
    </main>
  );
}

// Lê a sessão em tempo de requisição, por isso fica atrás do Suspense
async function Welcome() {
  const user = await requireUser();
  return (
    <>
      <header className="flex items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold tracking-tight">Olá, {user.name}</h1>
        <form action={logoutAction}>
          <Button type="submit" variant="outline">
            Sair
          </Button>
        </form>
      </header>
      <p className="text-muted-foreground">
        Seu perfil público será <span className="font-mono text-foreground">/u/{user.slug}</span>. As suas tecnologias aparecem aqui na próxima etapa.
      </p>
    </>
  );
}
