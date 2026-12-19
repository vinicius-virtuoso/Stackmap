import Link from "next/link";
import { type ReactNode, Suspense } from "react";
import { buttonVariants } from "@/components/ui/button";
import { hasSession } from "@/lib/session";

// Mostra `member` para quem já tem sessão e `guest` para os outros. Ler cookies é dinâmico, então fica atrás do
// Suspense: a página continua estática e o `guest` é o que aparece primeiro.
export function SessionSwitch({ guest, member }: { guest: ReactNode; member: ReactNode }) {
  return (
    <Suspense fallback={guest}>
      <Switch guest={guest} member={member} />
    </Suspense>
  );
}

async function Switch({ guest, member }: { guest: ReactNode; member: ReactNode }) {
  return (await hasSession()) ? member : guest;
}

export function DashboardLink({ className = "", plain = false }: { className?: string; plain?: boolean }) {
  return (
    <Link href="/dashboard" className={plain ? className : buttonVariants({ size: "lg", className })}>
      Ir para o painel
    </Link>
  );
}
