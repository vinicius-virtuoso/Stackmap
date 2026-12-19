# Deploy na ShardCloud (plano Basic)

São três peças: **Postgres**, **API** (Nest) e **web** (Next). O web é a única que o público acessa; a API só aceita chamadas que levem o `BFF_SECRET`.
Cada app roda como um projeto Node.js da ShardCloud, com HTTPS grátis em `*.shardweb.app`.

> Testado localmente: os dois pacotes instalam com `npm install` numa pasta limpa, sobem com `node index.js` e o fluxo cadastro → foto → perfil funciona.
> **Não testado na ShardCloud**: confira os pontos da seção "Se algo falhar".

## 1. Gerar os pacotes (no WSL, na raiz do projeto)

```bash
API_SUBDOMAIN=stackmap-api WEB_SUBDOMAIN=stackmap bash deploy/shard/build.sh
```

Troque os subdomínios por nomes livres (só letras e números; se omitir, o painel escolhe). Saem dois ZIPs em `shard-dist/`:
`stackmap-api.zip` e `stackmap-web.zip`. Eles não levam `node_modules`: a hospedagem roda `npm install` sozinha.

## 2. Banco

No painel, crie um **PostgreSQL** e copie a string de conexão (`postgres://...`). Se o painel pedir SSL, acrescente `?sslmode=require`.

## 3. API

1. Crie uma aplicação Node.js e envie `stackmap-api.zip`.
2. Memória: 512 MB (já vem no `.shardcloud`).
3. Variáveis de ambiente:

| Variável | Valor |
|---|---|
| `NODE_ENV` | `production` |
| `DATABASE_URL` | a string do passo 2 |
| `JWT_ACCESS_SECRET` | um texto aleatório de 32+ caracteres (`openssl rand -hex 32`) |
| `BFF_SECRET` | outro texto aleatório de 32+ caracteres; **guarde, o web usa o mesmo** |
| `TRUST_PROXY_HOPS` | `1` (veja a seção de ajustes) |

4. Inicie. No primeiro start ela aplica as migrações e carrega as 54 tecnologias. Abra `https://<api>.shardweb.app/health`: deve responder `{"status":"ok"}`.

## 4. Web

1. Crie outra aplicação Node.js e envie `stackmap-web.zip` (768 MB de memória).
2. Variáveis de ambiente:

| Variável | Valor |
|---|---|
| `API_URL` | `https://<api>.shardweb.app` (sem barra no final) |
| `BFF_SECRET` | o mesmo valor da API |

3. Inicie e abra `https://<web>.shardweb.app`. Crie uma conta, envie uma foto e abra o perfil público.

## Atualizar

Rode o `build.sh` de novo e envie os ZIPs. As migrações rodam sozinhas a cada início da API.

## Se algo falhar

- **Cadastro dá "Serviço indisponível":** o web não chega à API. Confira `API_URL` e o `/health` da API.
- **Tudo responde "Acesso negado":** o `BFF_SECRET` é diferente nos dois apps.
- **Login não segura a sessão:** o endereço precisa ser HTTPS (os cookies são `Secure`).
- **A API não conecta ao banco:** use a string que o painel mostra; talvez precise de `?sslmode=require`.
- **O `npm install` da hospedagem falha no `sharp`:** a API usa `sharp` (binário nativo) para recortar as fotos.
- **Versão do Node:** o projeto foi feito para Node 24. O `.shardcloud` pede `VERSION=recommended`; se a versão oferecida for muito antiga, troque no painel.
- **`TRUST_PROXY_HOPS`:** é o número de proxies entre o web e a API. Se a ShardCloud puser um proxy na frente da API, o certo pode ser `2`. Errar não abre brecha (o `BFF_SECRET` protege), mas o limite de tentativas de login passa a contar por IP errado: se perceber que várias pessoas dividem o mesmo limite, teste `2`.

## O que não existe

- Backup automático do banco (veja se o painel oferece).
- Envio de e-mail.
- CI: o deploy é manual (ZIP).
