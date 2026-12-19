import Link from "next/link";
import type { ReactNode } from "react";
import { SiteHost } from "@/components/site-host";
import { CircuitBoard } from "@/components/tech-tile";

// Marca: um chip (quadrado vazado) com o núcleo cheio e um pino de cada lado
export function Logo({ className = "" }: { className?: string }) {
  return (
    <Link href="/" className={`inline-flex items-center gap-2.5 ${className}`}>
      <svg width="24" height="22" viewBox="0 0 24 22" aria-hidden="true">
        <rect x="5" y="2" width="14" height="14" rx="3" fill="none" stroke="var(--c-backend)" strokeWidth="2" />
        <rect x="9" y="6" width="6" height="6" rx="1" fill="var(--c-backend)" />
        <circle cx="2.5" cy="9" r="2" fill="var(--c-backend)" />
        <circle cx="21.5" cy="9" r="2" fill="var(--c-backend)" />
      </svg>
      <span className="display text-xl">stackmap</span>
    </Link>
  );
}

// Moldura das telas de entrar e criar conta: uma placa de exemplo ao lado do formulário
export function AuthShell({ title, lead, children }: { title: string; lead: string; children: ReactNode }) {
  return (
    <main className="grid flex-1 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      <aside className="hidden flex-col justify-between gap-10 border-r bg-card/60 p-12 lg:flex">
        <Logo />
        <div className="grid gap-8">
          <p className="display max-w-sm text-4xl">Seu stack ligado num único perfil.</p>
          <CircuitBoard
            center="seu-nome"
            items={[
              { name: "TypeScript", category: "frontend", level: "advanced", years: 4 },
              { name: "NestJS", category: "backend", level: "intermediate", years: 1 },
              { name: "PostgreSQL", category: "database", level: "intermediate", years: 2 },
              { name: "Docker", category: "devops", level: "basic" },
              { name: "React", category: "frontend", level: "advanced", years: 3 },
              { name: "Redis", category: "database", level: "learning" },
            ]}
          />
        </div>
        <p className="font-mono text-sm text-muted-foreground"><SiteHost />/u/seu-nome</p>
      </aside>
      <section className="flex items-center justify-center p-6 sm:p-12">
        <div className="grid w-full max-w-sm gap-8">
          <Logo className="lg:hidden" />
          <header className="grid gap-2">
            <h1 className="display text-4xl">{title}</h1>
            <p className="text-muted-foreground">{lead}</p>
          </header>
          {children}
        </div>
      </section>
    </main>
  );
}
