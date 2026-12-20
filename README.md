<div align="center">

# Stackmap

**Seu stack, ligado num único perfil.**

Cada tecnologia é um chip na sua placa: a categoria na cor, o nível no sinal.
Um endereço público para mostrar tudo.

**[Ver no ar: stackmap.viniciusvirtuoso.com](https://stackmap.viniciusvirtuoso.com)**

[![CI](https://github.com/vinicius-virtuoso/stackmap/actions/workflows/ci.yml/badge.svg)](https://github.com/vinicius-virtuoso/stackmap/actions/workflows/ci.yml)
![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=nextdotjs)
![NestJS](https://img.shields.io/badge/NestJS-12-E0234E?logo=nestjs&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Drizzle-4169E1?logo=postgresql&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)

<img src="docs/demo.gif" alt="Demonstração: cadastro, tecnologias, foto e perfil público" width="820">

</div>

## O que é

O Stackmap é uma aplicação onde cada pessoa que desenvolve monta o próprio perfil técnico: escolhe tecnologias de um catálogo curado, define nível e anos de experiência, envia uma foto e publica tudo num endereço como `/u/seu-nome`.

Começou como um projeto de curso em React (CRA) e foi reescrito do zero com uma arquitetura mais próxima de produção: front-end e API separados, autenticação própria, testes de integração com banco real e deploy gratuito.

## Funcionalidades

- **Cadastro e login** com sessão por cookies `httpOnly` e *refresh token* rotativo.
- **Catálogo de 54 tecnologias** em categorias (front-end, back-end, banco de dados, etc.), com nível e anos de experiência.
- **Painel** para editar nome, bio, endereço do perfil e visibilidade, reordenar tecnologias e enviar a foto.
- **Foto de perfil** recortada em quadrado (256×256, WebP), com os metadados EXIF removidos.
- **Perfil público** em `/u/[slug]`, com o visual de circuito.
- **Documentação da API** em `/docs`, que mostra o endereço real de onde está rodando.

## Arquitetura

```
 navegador ──► Next.js (BFF)  ──►  API NestJS  ──►  PostgreSQL
              páginas, cookies     regras e dados     Drizzle ORM
              Server Actions       JWT + refresh
```

| Parte | Pasta | Responsabilidade |
|---|---|---|
| Web | `apps/web` | Interface em Next.js. É o único cliente da API: guarda os cookies e repassa as chamadas. |
| API | `apps/api` | NestJS: autenticação, perfis, tecnologias, fotos e migrações. |
| Compartilhado | `packages/shared` | Schemas `zod` e tipos usados pelos dois lados, para o contrato não divergir. |

Monorepo com **pnpm** e **Turborepo**.

### Decisões de segurança

- Senhas com **Argon2**.
- Cookies `httpOnly`; o *refresh token* é trocado a cada uso e os vencidos são apagados por uma rotina.
- A API, quando pública, exige o cabeçalho `x-bff-secret`: só o servidor do Next consegue chamá-la (`/health` é a exceção).
- **Limite de requisições** global por IP e um limite mais baixo nas rotas de autenticação.
- `helmet` e validação de toda entrada com `zod`.
- A foto fica no PostgreSQL (`bytea`), então o deploy não depende de disco persistente.

## Tecnologias

**Web:** Next.js 16, React 19, Tailwind CSS 4, shadcn/ui, Vitest
**API:** NestJS 12, Drizzle ORM, PostgreSQL, Argon2, sharp, Jest
**Geral:** TypeScript, zod, pnpm, Turborepo, GitHub Actions

## Como rodar localmente

Precisa de **Node 24+**, **pnpm** e **Docker** (para o PostgreSQL).

```bash
git clone https://github.com/vinicius-virtuoso/stackmap.git
cd stackmap
pnpm install

cp .env.example .env
# edite o .env e defina JWT_ACCESS_SECRET (gere com: openssl rand -base64 48)

docker compose up -d db          # PostgreSQL em localhost:5433
pnpm --filter @stackmap/api db:migrate
pnpm --filter @stackmap/api db:seed

pnpm dev                         # web em :3000 e API em :3001
```

Abra <http://localhost:3000>.

## Testes

```bash
pnpm typecheck
pnpm lint
pnpm test                                   # unitários (web e API)

docker compose up -d db-test                # banco de testes em :5434
pnpm --filter @stackmap/api test:int        # integração, com PostgreSQL real
```

O GitHub Actions roda typecheck, lint, testes unitários, testes de integração (com um serviço PostgreSQL) e o build a cada pull request.

## Deploy

| Camada | Serviço | Observação |
|---|---|---|
| Web | Vercel | *Root Directory* `apps/web`; o `vercel.json` já define instalação e build. |
| API | Render | Docker, usando `deploy/Dockerfile`; as migrações rodam a cada subida. |
| Banco | Neon | PostgreSQL gerenciado. |

**Variáveis da API (Render):** `DATABASE_URL`, `JWT_ACCESS_SECRET`, `BFF_SECRET`, `TRUST_PROXY_HOPS=2`, `NODE_ENV=production`.
**Variáveis do web (Vercel):** `API_URL` (endereço da API) e `BFF_SECRET` (o mesmo valor da API).

No plano gratuito da Render a API dorme depois de alguns minutos sem uso; o primeiro acesso após a pausa demora um pouco mais.

## Estrutura

```
apps/
  api/        NestJS: auth, perfis, tecnologias, avatares, migrações (drizzle/)
  web/        Next.js: páginas, componentes, Server Actions
packages/
  shared/     schemas zod e tipos compartilhados
deploy/       Dockerfile da API
docs/         mídia do README
```

## Licença

Projeto pessoal, publicado para estudo e portfólio.
