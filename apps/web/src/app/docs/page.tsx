import { categories, levels } from "@stackmap/shared";
import Link from "next/link";
import { Suspense } from "react";
import { Logo } from "@/components/auth/auth-shell";
import { DashboardLink, SessionSwitch } from "@/components/session-switch";
import { siteOrigin } from "@/lib/site";

export const metadata = { title: "API pública · Stackmap", description: "Leia o catálogo de tecnologias e perfis públicos do Stackmap em JSON." };

type Endpoint = {
  id: string;
  path: string;
  summary: string;
  params?: { name: string; where: "path" | "query"; description: string }[];
  example: string;
  response: string;
  errors: [number, string][];
};

const endpoints = (BASE: string): Endpoint[] => [
  {
    id: "technologies",
    path: "/technologies",
    summary: "Lista o catálogo de tecnologias, ordenado por categoria e nome.",
    params: [{ name: "category", where: "query", description: `Filtra por categoria: ${categories.join(", ")}.` }],
    example: `curl "${BASE}/technologies?category=backend"`,
    response: `[
  {
    "id": "0b1c…",
    "name": "NestJS",
    "slug": "nestjs",
    "category": "backend",
    "icon": "nestjs"
  }
]`,
    errors: [[400, "category inválida"]],
  },
  {
    id: "profile",
    path: "/profiles/{slug}",
    summary: "Devolve um perfil público com as tecnologias na ordem escolhida pela pessoa.",
    params: [{ name: "slug", where: "path", description: "Endereço do perfil, em minúsculas ou maiúsculas." }],
    example: `curl "${BASE}/profiles/sinho-dev"`,
    response: `{
  "name": "Vinicius",
  "slug": "sinho-dev",
  "bio": "Dev full stack em evolução.",
  "avatarUrl": "/avatars/3f2c…-1766000000000.webp",
  "technologies": [
    {
      "technology": { "id": "0b1c…", "name": "Angular", "slug": "angular", "category": "frontend", "icon": "angular" },
      "level": "advanced",
      "yearsExperience": 3,
      "position": 0
    }
  ]
}`,
    errors: [
      [400, "slug com formato inválido"],
      [404, "perfil inexistente ou privado (as duas respostas são idênticas)"],
    ],
  },
];

export default function DocsPage() {
  return (
    <>
      <header className="border-b bg-background">
        <div className="mx-auto flex h-16 w-full max-w-4xl items-center justify-between px-6">
          <Logo />
          <SessionSwitch
            guest={
              <Link href="/cadastro" className="text-sm text-primary underline-offset-4 hover:underline">
                Criar conta
              </Link>
            }
            member={<DashboardLink plain className="text-sm text-primary underline-offset-4 hover:underline" />}
          />
        </div>
      </header>
      <Suspense fallback={<main className="mx-auto w-full max-w-4xl flex-1 p-6 py-12" />}>
        <DocsBody />
      </Suspense>
    </>
  );
}

// O endereço dos exemplos é o do próprio site, lido da requisição
async function DocsBody() {
  const { origin, host } = await siteOrigin();
  const BASE = `${origin}/api/v1`;
  return (
      <main className="mx-auto grid w-full max-w-4xl flex-1 gap-12 p-6 py-12">
        <div className="grid gap-3">
          <h1 className="display text-4xl">API pública</h1>
          <p className="max-w-prose text-muted-foreground">
            Leitura do catálogo e dos perfis públicos em JSON. Não precisa de chave nem de login, e o e-mail das pessoas nunca aparece.
          </p>
          <p className="font-mono text-sm">{BASE}</p>
        </div>

        <section aria-labelledby="geral-h" className="grid gap-3">
          <h2 id="geral-h" className="display text-2xl">
            Regras gerais
          </h2>
          <ul className="grid gap-1 text-sm">
            <li>Só o método GET. Respostas em JSON, com CORS aberto.</li>
            <li>
              Níveis possíveis: <code className="font-mono">{levels.join(", ")}</code>.
            </li>
            <li>
              <code className="font-mono">avatarUrl</code> é um caminho a partir de <code className="font-mono">{host}</code> (WebP quadrado de 256 px) ou{" "}
              <code className="font-mono">null</code> quando a pessoa não enviou foto.
            </li>
            <li>
              Erros vêm como <code className="font-mono">{`{ "code", "message" }`}</code>. Passou do limite de requisições: 429.
            </li>
          </ul>
        </section>

        {endpoints(BASE).map((e) => (
          <section key={e.id} id={e.id} aria-labelledby={`${e.id}-h`} className="grid gap-4">
            <h2 id={`${e.id}-h`} className="display text-2xl">
              <span className="mr-3 bg-secondary px-2 py-0.5 font-mono text-sm">GET</span>
              <span className="font-mono">{e.path}</span>
            </h2>
            <p>{e.summary}</p>
            {e.params && (
              <dl className="grid gap-2 border bg-card p-4 text-sm">
                {e.params.map((p) => (
                  <div key={p.name} className="grid gap-0.5">
                    <dt className="font-mono">
                      {p.name} <span className="text-muted-foreground">({p.where})</span>
                    </dt>
                    <dd className="text-muted-foreground">{p.description}</dd>
                  </div>
                ))}
              </dl>
            )}
            <Code label="Exemplo">{e.example}</Code>
            <Code label="Resposta 200">{e.response}</Code>
            <ul className="grid gap-1 text-sm">
              {e.errors.map(([status, text]) => (
                <li key={status}>
                  <span className="font-mono">{status}</span> · {text}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </main>
  );
}

function Code({ label, children }: { label: string; children: string }) {
  return (
    <figure className="grid gap-1.5">
      <figcaption className="text-sm text-muted-foreground">{label}</figcaption>
      <pre tabIndex={0} className="overflow-x-auto border bg-card p-4 font-mono text-sm">
        <code>{children}</code>
      </pre>
    </figure>
  );
}
