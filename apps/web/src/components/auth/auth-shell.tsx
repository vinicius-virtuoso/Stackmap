import Link from "next/link";
import type { ReactNode } from "react";
import { TechTile, TileGrid } from "@/components/tech-tile";

// Marca: quatro blocos, três cheios e um tracejado (o que ainda se está aprendendo)
export function Logo({ className = "" }: { className?: string }) {
  return (
    <Link href="/" className={`inline-flex items-center gap-2.5 text-lg tracking-tight ${className}`}>
      <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true">
        <rect x="1" y="1" width="9" height="9" rx="2" fill="#ff8a6b" stroke="currentColor" strokeWidth="1.5" />
        <rect x="12" y="1" width="9" height="9" rx="2" fill="#7fa8ff" stroke="currentColor" strokeWidth="1.5" />
        <rect x="1" y="12" width="9" height="9" rx="2" fill="#ffc94d" stroke="currentColor" strokeWidth="1.5" />
        <rect x="12" y="12" width="9" height="9" rx="2" fill="none" stroke="currentColor" strokeWidth="1.5" strokeDasharray="3 2" />
      </svg>
      <span className="display text-xl">Stackmap</span>
    </Link>
  );
}

// Moldura das telas de entrar e criar conta: um perfil de exemplo ao lado do formulário
export function AuthShell({ title, lead, children }: { title: string; lead: string; children: ReactNode }) {
  return (
    <main className="grid flex-1 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      <aside className="hidden flex-col justify-between gap-10 border-r bg-secondary p-12 lg:flex">
        <Logo />
        <div className="grid gap-8">
          <p className="display max-w-sm text-5xl">Seu stack num link só seu.</p>
          <TileGrid intro className="max-w-md">
            <TechTile name="TypeScript" category="frontend" level="advanced" years={4} index={0} />
            <TechTile name="React" category="frontend" level="advanced" years={3} index={1} />
            <TechTile name="NestJS" category="backend" level="intermediate" years={1} index={2} />
            <TechTile name="PostgreSQL" category="database" level="intermediate" years={2} index={3} />
            <TechTile name="Docker" category="devops" level="basic" index={4} />
            <TechTile name="Redis" category="database" level="learning" index={5} />
          </TileGrid>
        </div>
        <p className="font-mono text-sm text-muted-foreground">stackmap.app/u/seu-nome</p>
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
