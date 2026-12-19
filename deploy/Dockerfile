# syntax=docker/dockerfile:1
# Uma imagem de build para o monorepo e dois alvos finos: `api` e `web`.
# Contexto: a raiz do repositório (docker compose -f docker-compose.prod.yml build).
# shortcut: as imagens carregam as devDependencies (~1 GB cada); trocar por `pnpm deploy --prod` se o disco apertar.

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
RUN pnpm --filter @stackmap/shared build \
 && pnpm --filter @stackmap/api build \
 && pnpm --filter @stackmap/web build

FROM build AS api
ENV NODE_ENV=production
WORKDIR /app/apps/api
# fotos de perfil: precisa ser um volume (docker-compose.prod.yml)
RUN mkdir -p /data/avatars && chown node:node /data/avatars
USER node
EXPOSE 3001
CMD ["node", "dist/main.js"]

FROM build AS web
ENV NODE_ENV=production
WORKDIR /app/apps/web
# o `next start` grava cache dentro de .next
RUN chown -R node:node .next
USER node
EXPOSE 3000
CMD ["pnpm", "exec", "next", "start", "-p", "3000"]
