# syntax=docker/dockerfile:1
# Uma base e dois alvos finos: `web` e `api`. Contexto: a raiz do repositório.
# O alvo `api` é o ÚLTIMO de propósito: um `docker build` sem --target (Render) gera a API,
# e nunca compila o Next.js (a Render gratuita tem só 512 MB de RAM).
# shortcut: as imagens carregam as devDependencies; trocar por `pnpm deploy --prod` se o disco apertar.

FROM node:24-slim AS base
ENV PNPM_HOME=/pnpm
ENV PATH=$PNPM_HOME:$PATH
RUN corepack enable
WORKDIR /app

FROM base AS build
# primeiro só os manifestos, para o `install` ficar em cache quando só o código muda
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/api/package.json apps/api/
COPY apps/web/package.json apps/web/
COPY packages/shared/package.json packages/shared/
RUN pnpm install --frozen-lockfile
COPY . .

FROM build AS web
RUN pnpm --filter @stackmap/shared build && pnpm --filter @stackmap/web build
ENV NODE_ENV=production
WORKDIR /app/apps/web
# o `next start` grava cache dentro de .next
RUN chown -R node:node .next
USER node
EXPOSE 3000
CMD ["pnpm", "exec", "next", "start", "-p", "3000"]

FROM build AS api
RUN pnpm --filter @stackmap/shared build && pnpm --filter @stackmap/api build
ENV NODE_ENV=production
WORKDIR /app/apps/api
USER node
EXPOSE 3001
# aplica as migrações a cada subida e só então inicia a API (assim o painel da Render não precisa de comando próprio)
CMD ["sh", "-c", "node dist/database/migrate.js && node dist/main.js"]
