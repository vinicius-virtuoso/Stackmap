import { type Category, type Level, categories } from "@stackmap/shared";
import Link from "next/link";
import { Logo } from "@/components/auth/auth-shell";
import { CircuitBoard, LevelLegend, TechTile, TileGrid } from "@/components/tech-tile";
import { DashboardLink, SessionSwitch } from "@/components/session-switch";
import { SiteHost } from "@/components/site-host";
import { buttonVariants } from "@/components/ui/button";
import { categoryLabel } from "@/lib/labels";

type Sample = { name: string; category: Category; level: Level; years?: number };

// A ordem segue os encaixes da placa: topo, esquerda, direita, base, e os quatro cantos
const sample: Sample[] = [
  { name: "TypeScript", category: "frontend", level: "advanced", years: 4 },
  { name: "NestJS", category: "backend", level: "intermediate", years: 1 },
  { name: "Node.js", category: "backend", level: "advanced", years: 4 },
  { name: "Docker", category: "devops", level: "basic", years: 2 },
  { name: "React", category: "frontend", level: "advanced", years: 3 },
  { name: "Next.js", category: "frontend", level: "intermediate", years: 2 },
  { name: "PostgreSQL", category: "database", level: "intermediate", years: 3 },
  { name: "React Native", category: "mobile", level: "learning" },
];

const cta = "h-11 px-5 text-base";

export default function Home() {
  return (
    <>
      <header className="mx-auto flex h-20 w-full max-w-6xl items-center justify-between px-6">
        <Logo />
        <nav aria-label="Principal" className="flex items-center gap-2 text-sm text-muted-foreground sm:gap-5">
          <Link href="/docs" className="hidden px-2 py-3 hover:text-foreground sm:inline">
            API
          </Link>
          <SessionSwitch
            guest={
              <>
                <Link href="/login" className="px-2 py-3 hover:text-foreground">
                  Entrar
                </Link>
                <Link href="/cadastro" className={buttonVariants({ size: "lg" })}>
                  Criar conta
                </Link>
              </>
            }
            member={<DashboardLink />}
          />
        </nav>
      </header>

      <main>
        <section className="mx-auto grid w-full max-w-6xl items-center gap-12 px-6 pb-20 pt-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:pt-16">
          <div className="grid gap-6">
            <h1 className="display text-[clamp(2.5rem,5.6vw,4.75rem)]">
              Seu stack, <span className="text-primary">ligado</span> num único perfil.
            </h1>
            <p className="max-w-md text-lg text-muted-foreground">
              Cada tecnologia é um chip na sua placa: a categoria na cor, o nível no sinal. Um endereço público para mostrar tudo.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <SessionSwitch
                guest={
                  <Link href="/cadastro" className={buttonVariants({ size: "lg", className: cta })}>
                    Criar meu perfil
                  </Link>
                }
                member={<DashboardLink className={cta} />}
              />
              <Link href="/docs" className={buttonVariants({ size: "lg", variant: "outline", className: cta })}>
                Ver a API
              </Link>
            </div>
            <div className="mt-4 max-w-md border bg-card p-4 font-mono text-sm leading-relaxed text-muted-foreground">
              <p>
                <span className="text-[var(--c-devops)]">$</span> <span className="text-foreground">curl <SiteHost />/api/v1/profiles/seu-nome</span>
              </p>
              <p>{`{ "name": "…", "technologies": [ … ] }`}</p>
            </div>
          </div>

          <div className="grid gap-4">
            <div className="hidden sm:block">
              <CircuitBoard items={sample} center="seu-nome" hint="/u/seu-nome" />
            </div>
            <TileGrid className="sm:hidden">
              {sample.map((s) => (
                <TechTile key={s.name} {...s} />
              ))}
            </TileGrid>
            <LevelLegend />
          </div>
        </section>

        <section aria-labelledby="ler-h" className="border-y bg-card/60">
          <div className="mx-auto grid w-full max-w-6xl gap-12 px-6 py-20 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
            <div className="grid content-start gap-4">
              <h2 id="ler-h" className="display text-4xl">
                Cor é categoria. Sinal é nível.
              </h2>
              <p className="max-w-md text-muted-foreground">
                Quem abre o seu perfil entende em um olhar o que você domina e o que ainda está aprendendo. A borda tracejada marca o que está em estudo.
              </p>
              <ul className="mt-2 flex flex-wrap gap-x-5 gap-y-2 text-sm" aria-label="Categorias">
                {categories.map((c) => (
                  <li key={c} className="flex items-center gap-2" data-c={c}>
                    <span className="size-2.5 rounded-full bg-(--c)" aria-hidden />
                    {categoryLabel[c]}
                  </li>
                ))}
              </ul>
            </div>
            <TileGrid className="grid-cols-2 self-center sm:grid-cols-4">
              {(["learning", "basic", "intermediate", "advanced"] as const).map((l) => (
                <TechTile key={l} name="React" category="frontend" level={l} />
              ))}
            </TileGrid>
          </div>
        </section>

        <section aria-labelledby="link-h" className="mx-auto grid w-full max-w-6xl gap-10 px-6 py-24">
          <h2 id="link-h" className="display text-[clamp(2rem,5vw,3.5rem)]">
            Um endereço só seu
          </h2>
          <p className="font-mono text-[clamp(1.1rem,3.4vw,2.25rem)]">
            <SiteHost />/u/<span className="text-primary">seu-nome</span>
          </p>
          <dl className="grid gap-8 sm:grid-cols-3">
            <div className="grid gap-1">
              <dt className="font-medium">Público ou privado</dt>
              <dd className="text-muted-foreground">Você decide quem vê. Perfil privado responde igual a perfil que não existe.</dd>
            </div>
            <div className="grid gap-1">
              <dt className="font-medium">E-mail fora do perfil</dt>
              <dd className="text-muted-foreground">O perfil mostra nome, bio e tecnologias. Nada além disso sai do servidor.</dd>
            </div>
            <div className="grid gap-1">
              <dt className="font-medium">Também em JSON</dt>
              <dd className="text-muted-foreground">
                Use seu stack em outro site pela{" "}
                <Link href="/docs" className="text-primary underline underline-offset-4">
                  API pública
                </Link>
                .
              </dd>
            </div>
          </dl>
        </section>

        <section aria-labelledby="fim-h" className="border-t bg-card/60">
          <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-8 px-6 py-20">
            <h2 id="fim-h" className="display max-w-xl text-[clamp(2rem,5vw,3.5rem)]">
              Monte o seu perfil em um minuto.
            </h2>
            <SessionSwitch
              guest={
                <Link href="/cadastro" className={buttonVariants({ size: "lg", className: cta })}>
                  Criar conta
                </Link>
              }
              member={<DashboardLink className={cta} />}
            />
          </div>
        </section>
      </main>

      <footer className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-8 text-sm">
        <Logo />
        <nav aria-label="Rodapé" className="flex flex-wrap gap-5 text-muted-foreground">
          <a href="https://viniciusvirtuoso.com" className="hover:text-foreground">
            Feito por Vinicius Virtuoso
          </a>
          <Link href="/docs" className="hover:text-foreground">
            API pública
          </Link>
          <SessionSwitch
            guest={
              <>
                <Link href="/login" className="hover:text-foreground">
                  Entrar
                </Link>
                <Link href="/cadastro" className="hover:text-foreground">
                  Criar conta
                </Link>
              </>
            }
            member={<DashboardLink plain className="hover:text-foreground" />}
          />
        </nav>
      </footer>
    </>
  );
}
