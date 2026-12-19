#!/usr/bin/env bash
# Monta os dois pacotes ZIP da ShardCloud (API e web) a partir do código compilado.
# A hospedagem recusa node_modules e roda `npm install` sozinha, por isso o pacote leva o build pronto
# e um package.json só com as dependências de produção.
# Uso (na raiz do repositório):  API_SUBDOMAIN=meuapi WEB_SUBDOMAIN=meuapp bash deploy/shard/build.sh
set -euo pipefail
cd "$(dirname "$0")/../.."

OUT=shard-dist
rm -rf "$OUT"
mkdir -p "$OUT/api" "$OUT/web"

pnpm --filter @stackmap/shared build
pnpm --filter @stackmap/api build
pnpm --filter @stackmap/web build

# package.json de produção: só `dependencies`; o pacote compartilhado vira uma pasta local (file:./shared)
prod_package() {
  node -e '
    const [src, dest, start] = process.argv.slice(1);
    const p = JSON.parse(require("fs").readFileSync(src, "utf8"));
    const out = {
      name: p.name, version: p.version, private: true, type: p.type,
      scripts: start ? { start } : undefined,
      dependencies: { ...p.dependencies, "@stackmap/shared": "file:./shared" },
    };
    // só entram no CSS durante o build; em produção não são carregados
    delete out.dependencies.shadcn;
    delete out.dependencies["tw-animate-css"];
    require("fs").writeFileSync(dest, JSON.stringify(out, null, 2) + "\n");
  ' "$1" "$2" "${3:-}"
}
copy_shared() {
  mkdir -p "$1/shared"
  cp packages/shared/package.json "$1/shared/"
  cp -r packages/shared/dist "$1/shared/dist"
}
shardcloud() { # nome, memória, subdomínio (opcional)
  {
    echo "DISPLAY_NAME=$1"
    echo "MAIN=index.js"
    echo "MEMORY=$2"
    echo "VERSION=recommended"
    if [ -n "${3:-}" ]; then echo "SUBDOMAIN=$3"; fi
  } > "$4/.shardcloud"
}

# ---- API
prod_package apps/api/package.json "$OUT/api/package.json"
copy_shared "$OUT/api"
cp -r apps/api/dist "$OUT/api/dist"
cp -r apps/api/drizzle "$OUT/api/drizzle"
cat > "$OUT/api/index.js" <<'JS'
// Ponto de entrada da hospedagem: aplica as migrações (idempotentes) e só então sobe a API.
process.env.PORT ??= "80";
await import("./dist/database/migrate.js");
await import("./dist/main.js");
JS
shardcloud "Stackmap API" 512 "${API_SUBDOMAIN:-}" "$OUT/api"

# ---- Web
prod_package apps/web/package.json "$OUT/web/package.json"
copy_shared "$OUT/web"
cp -r apps/web/.next "$OUT/web/.next"
rm -rf "$OUT/web/.next/cache" "$OUT/web/.next/dev" "$OUT/web/.next/diagnostics"
cp -r apps/web/public "$OUT/web/public"
cp apps/web/next.config.ts "$OUT/web/next.config.ts"
cat > "$OUT/web/index.js" <<'JS'
// Ponto de entrada da hospedagem: equivale a `next start -p 80`.
process.argv.push("start", "-p", process.env.PORT ?? "80", "-H", "0.0.0.0");
require("next/dist/bin/next");
JS
shardcloud "Stackmap Web" 768 "${WEB_SUBDOMAIN:-}" "$OUT/web"

# ---- ZIPs (o painel aceita ZIP ou RAR): um por aplicação e um com tudo, para entregar ao Shard AI de uma vez
cp deploy/shard/LEIAME.txt "$OUT/LEIAME.txt"
python3 - <<'PY'
import os, zipfile
def add(z, root, prefix=""):
    for folder, _, files in os.walk(root):
        for f in files:
            path = os.path.join(folder, f)
            z.write(path, os.path.join(prefix, os.path.relpath(path, root)))
for name in ("api", "web"):
    with zipfile.ZipFile(f"shard-dist/stackmap-{name}.zip", "w", zipfile.ZIP_DEFLATED) as z:
        add(z, os.path.join("shard-dist", name))
with zipfile.ZipFile("shard-dist/stackmap-completo.zip", "w", zipfile.ZIP_DEFLATED) as z:
    z.write("shard-dist/LEIAME.txt", "LEIAME.txt")
    for name in ("api", "web"):
        add(z, os.path.join("shard-dist", name), name)
PY
ls -lh "$OUT"/*.zip
