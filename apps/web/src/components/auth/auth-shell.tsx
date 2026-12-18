import Link from "next/link";
import type { ReactNode } from "react";

const LEVELS = [
  { name: "TypeScript", on: 4 },
  { name: "React", on: 3 },
  { name: "PostgreSQL", on: 2 },
  { name: "Redis", on: 1 },
];

export function Logo({ className = "" }: { className?: string }) {
  return (
    <Link href="/" className={`inline-flex items-center gap-2 text-lg font-medium tracking-tight ${className}`}>
      <svg width="22" height="22" viewBox="0 0 32 32" aria-hidden="true">
        <path d="M6 26a10 10 0 0 1 20 0" fill="none" stroke="currentColor" strokeWidth="5" />
      </svg>
      Stackmap
    </Link>
  );
}

// Moldura das telas de entrar e criar conta: painel escuro com o produto, formulário ao lado
export function AuthShell({ title, lead, children }: { title: string; lead: string; children: ReactNode }) {
  return (
    <main className="grid flex-1 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      <aside className="hidden flex-col justify-between bg-[#0b0c0e] p-12 text-[#eef0f3] lg:flex">
        <Logo />
        <div className="grid gap-8">
          <p className="max-w-sm text-4xl font-medium leading-[1.05] tracking-tight">Seu stack, num link só seu.</p>
          <ul className="grid max-w-sm gap-2" aria-label="Exemplo de perfil">
            {LEVELS.map((t) => (
              <li key={t.name} className="flex items-center justify-between bg-[#17181a] px-4 py-3 text-sm">
                {t.name}
                <span className="grid grid-cols-4 gap-1" aria-hidden="true">
                  {[1, 2, 3, 4].map((n) => (
                    <i key={n} className={`block h-1.5 w-4 ${n <= t.on ? "bg-[#eef0f3]" : "bg-white/15"}`} />
                  ))}
                </span>
              </li>
            ))}
          </ul>
        </div>
        <p className="font-mono text-xs text-[#8e8f92]">54 tecnologias · 4 níveis · /u/seu-nome</p>
      </aside>
      <section className="flex items-center justify-center p-6 sm:p-12">
        <div className="grid w-full max-w-sm gap-8">
          <Logo className="lg:hidden" />
          <header className="grid gap-2">
            <h1 className="text-3xl font-medium tracking-tight">{title}</h1>
            <p className="text-muted-foreground">{lead}</p>
          </header>
          {children}
        </div>
      </section>
    </main>
  );
}
