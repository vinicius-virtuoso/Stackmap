import { type Category, type Level, categories, levels } from "@stackmap/shared";
import Link from "next/link";
import { Logo } from "@/components/auth/auth-shell";
import { TechTile, TileGrid } from "@/components/tech-tile";
import { buttonVariants } from "@/components/ui/button";
import { categoryLabel, levelLabel } from "@/lib/labels";

const sample: [name: string, category: Category, level: Level, years: number][] = [
  ["TypeScript", "frontend", "advanced", 4],
  ["React", "frontend", "advanced", 3],
  ["Next.js", "frontend", "intermediate", 2],
  ["Tailwind CSS", "frontend", "intermediate", 2],
  ["HTML", "frontend", "advanced", 5],
  ["NestJS", "backend", "intermediate", 1],
  ["Node.js", "backend", "advanced", 4],
  ["Python", "backend", "basic", 1],
  ["GraphQL", "backend", "learning", 0],
  ["PostgreSQL", "database", "intermediate", 3],
  ["Redis", "database", "basic", 1],
  ["MongoDB", "database", "learning", 0],
  ["Docker", "devops", "intermediate", 2],
  ["Git", "devops", "advanced", 5],
  ["Linux", "devops", "intermediate", 3],
  ["AWS", "devops", "learning", 0],
  ["React Native", "mobile", "basic", 1],
  ["Flutter", "mobile", "learning", 0],
  ["Figma", "other", "basic", 2],
  ["Jest", "other", "intermediate", 2],
];

const cta = "h-11 px-5 text-base";

export default function Home() {
  return (
    <>
      <header className="mx-auto flex h-20 w-full max-w-6xl items-center justify-between px-6">
        <Logo />
        <nav aria-label="Principal" className="flex items-center gap-2 text-sm sm:gap-5">
          <Link href="/docs" className="hidden px-2 py-3 underline-offset-4 hover:underline sm:inline">
            API
          </Link>
          <Link href="/login" className="px-2 py-3 underline-offset-4 hover:underline">
            Entrar
          </Link>
          <Link href="/cadastro" className={buttonVariants({ size: "lg" })}>
            Criar conta
          </Link>
        </nav>
      </header>

      <main>
        <section className="mx-auto grid w-full max-w-6xl items-center gap-12 px-6 pb-20 pt-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:pt-16">
          <div className="grid gap-6">
            <h1 className="display text-[clamp(2.75rem,6.5vw,5.25rem)]">Seu stack, como uma tabela periódica.</h1>
            <p className="max-w-md text-lg text-muted-foreground">
              Cada tecnologia vira um bloco, preenchido até o seu nível. Compartilhe tudo num endereço só:{" "}
              <span className="font-mono text-base text-foreground">stackmap.app/u/seu-nome</span>
            </p>
            <div className="flex flex-wrap items-center gap-5">
              <Link href="/cadastro" className={buttonVariants({ size: "lg", className: cta })}>
                Criar meu perfil
              </Link>
              <a href="#ler-h" className="underline underline-offset-4">
                Como ler os blocos
              </a>
            </div>
          </div>
          <TileGrid intro className="grid-cols-4 sm:grid-cols-5">
            {sample.map(([name, category, level, years], i) => (
              <TechTile key={name} name={name} category={category} level={level} years={years} index={i} />
            ))}
          </TileGrid>
        </section>

        <section aria-labelledby="ler-h" className="border-y bg-secondary">
          <div className="mx-auto grid w-full max-w-6xl gap-12 px-6 py-20 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
            <div className="grid content-start gap-4">
              <h2 id="ler-h" className="display text-4xl">
                Nível é preenchimento. Cor é categoria.
              </h2>
              <p className="max-w-md text-muted-foreground">
                Quem abre o seu perfil entende em um olhar o que você domina e o que ainda está aprendendo. A borda tracejada marca o que está em estudo.
              </p>
              <ul className="mt-2 flex flex-wrap gap-x-5 gap-y-2 text-sm" aria-label="Categorias">
                {categories.map((c) => (
                  <li key={c} className="flex items-center gap-2" data-c={c}>
                    <span className="size-3 rounded-full border-[1.5px] border-foreground bg-(--c)" aria-hidden />
                    {categoryLabel[c]}
                  </li>
                ))}
              </ul>
            </div>
            <ul className="grid grid-cols-4 gap-3 self-center">
              {levels.map((l) => (
                <li key={l} className="grid gap-2">
                  <ul className="contents">
                    <TechTile name="React" category="frontend" level={l} />
                  </ul>
                  <span className="text-sm font-medium">{levelLabel[l]}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section aria-labelledby="link-h" className="mx-auto grid w-full max-w-6xl gap-10 px-6 py-24">
          <h2 id="link-h" className="display text-[clamp(2rem,5vw,4rem)]">
            Um endereço só seu
          </h2>
          <p className="font-mono text-[clamp(1.1rem,3.4vw,2.25rem)]">
            stackmap.app/u/<span className="bg-[var(--c-database)] px-1">seu-nome</span>
          </p>
          <dl className="grid gap-8 sm:grid-cols-3">
            <div className="grid gap-1">
              <dt className="font-semibold">Público ou privado</dt>
              <dd className="text-muted-foreground">Você decide quem vê. Perfil privado responde igual a perfil que não existe.</dd>
            </div>
            <div className="grid gap-1">
              <dt className="font-semibold">E-mail fora do perfil</dt>
              <dd className="text-muted-foreground">O perfil mostra nome, bio e tecnologias. Nada além disso sai do servidor.</dd>
            </div>
            <div className="grid gap-1">
              <dt className="font-semibold">Também em JSON</dt>
              <dd className="text-muted-foreground">
                Use seu stack em outro site pela{" "}
                <Link href="/docs" className="underline underline-offset-4">
                  API pública
                </Link>
                .
              </dd>
            </div>
          </dl>
        </section>

        <section aria-labelledby="fim-h" className="bg-primary text-primary-foreground">
          <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-8 px-6 py-20">
            <h2 id="fim-h" className="display max-w-xl text-[clamp(2rem,5vw,3.75rem)]">
              Monte o seu perfil em um minuto.
            </h2>
            <Link href="/cadastro" className={buttonVariants({ size: "lg", variant: "secondary", className: cta })}>
              Criar conta
            </Link>
          </div>
        </section>
      </main>

      <footer className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-8 text-sm">
        <Logo />
        <nav aria-label="Rodapé" className="flex gap-5 text-muted-foreground">
          <Link href="/docs" className="underline-offset-4 hover:underline">
            API pública
          </Link>
          <Link href="/login" className="underline-offset-4 hover:underline">
            Entrar
          </Link>
          <Link href="/cadastro" className="underline-offset-4 hover:underline">
            Criar conta
          </Link>
        </nav>
      </footer>
    </>
  );
}
