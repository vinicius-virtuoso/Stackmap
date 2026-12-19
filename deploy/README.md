# Deploy do Stackmap na Oracle Cloud (Always Free)

Tudo roda em Docker Compose numa única VM: Nginx (única porta pública), web (Next.js), API (Nest) e PostgreSQL.
As fotos de perfil e o banco ficam em volumes do Docker. **Faça backup dos dois** (veja o fim).

> Os limites do plano gratuito da Oracle mudam; confira em oracle.com/cloud/free antes de depender deles.

## 1. Criar a VM

1. Crie a conta em oracle.com/cloud/free (pede cartão para validar; as instâncias Always Free não são cobradas).
2. Em **Compute → Instances → Create instance**:
   - Imagem: **Ubuntu 24.04**.
   - Shape: **VM.Standard.A1.Flex** (Ampere, ARM), 2 OCPU e 12 GB de RAM já sobram. Evite a AMD `E2.1.Micro`: 1 GB de RAM não aguenta o `next build`.
   - Chave SSH: gere uma nova e guarde o arquivo `.key`.
3. Em **Networking → VCN → Security List**, adicione regras de entrada TCP para as portas **80** e **443** (origem `0.0.0.0/0`).
4. Se faltar capacidade A1 na sua região, tente de novo mais tarde ou em outro domínio de disponibilidade.

## 2. Preparar a VM

```bash
ssh -i sua-chave.key ubuntu@IP_DA_VM

# Docker + Compose
curl -fsSL https://get.docker.com | sudo sh
sudo usermod -aG docker ubuntu && newgrp docker

# O Ubuntu da Oracle vem com iptables fechado: libere 80 e 443
sudo iptables -I INPUT 6 -m state --state NEW -p tcp --dport 80 -j ACCEPT
sudo iptables -I INPUT 6 -m state --state NEW -p tcp --dport 443 -j ACCEPT
sudo apt-get install -y iptables-persistent && sudo netfilter-persistent save

# Swap de 2 GB ajuda o build do Next em máquinas com pouca RAM
sudo fallocate -l 2G /swapfile && sudo chmod 600 /swapfile && sudo mkswap /swapfile && sudo swapon /swapfile
```

## 3. Levar o código

Sem GitHub: do seu computador, `rsync -az --exclude node_modules --exclude .next --exclude dist --exclude .git --exclude '.env*' -e "ssh -i sua-chave.key" ./ ubuntu@IP_DA_VM:~/stackmap/`.
Com GitHub: `git clone` do repositório na VM.

## 4. Configurar e subir (primeiro teste, sem HTTPS)

```bash
cd ~/stackmap
cp deploy/env.example .env.prod
# preencha POSTGRES_PASSWORD e JWT_ACCESS_SECRET:  openssl rand -hex 32
nano .env.prod
docker compose --env-file .env.prod -f docker-compose.prod.yml up -d --build
docker compose --env-file .env.prod -f docker-compose.prod.yml ps
```

O primeiro build leva alguns minutos. O serviço `migrate` aplica as migrações e o catálogo e termina sozinho (`Exited (0)` é o esperado).

Para testar sem domínio, abra um túnel e use `http://localhost:8080` no seu navegador (o navegador aceita cookies `Secure` em `localhost`):

```bash
ssh -i sua-chave.key -L 8080:localhost:80 ubuntu@IP_DA_VM
```

## 5. HTTPS com domínio

O login usa cookies `Secure`: **sem HTTPS, ninguém consegue entrar** fora do `localhost`. Você precisa de um domínio apontando para o IP da VM (registro `A`). Se não tiver, serviços como o DuckDNS dão subdomínios gratuitos.

```bash
# certificado (a porta 80 precisa estar livre: pare o nginx antes)
docker compose --env-file .env.prod -f docker-compose.prod.yml stop nginx
sudo apt-get install -y certbot
sudo certbot certonly --standalone -d stackmap.exemplo.com

# em .env.prod:
#   DOMAIN=stackmap.exemplo.com
#   NGINX_TEMPLATE=./deploy/nginx.tls.conf
docker compose --env-file .env.prod -f docker-compose.prod.yml up -d

# renovação automática (o certbot renova a cada ~60 dias)
echo '0 4 * * * root certbot renew --quiet --pre-hook "docker stop stackmap-prod-nginx-1" --post-hook "docker start stackmap-prod-nginx-1"' | sudo tee /etc/cron.d/certbot-stackmap
```

## 6. Atualizar depois

```bash
cd ~/stackmap   # com o código novo
docker compose --env-file .env.prod -f docker-compose.prod.yml up -d --build
```

As migrações rodam sozinhas a cada subida.

## 7. Backup (não pule)

```bash
# banco
docker compose --env-file .env.prod -f docker-compose.prod.yml exec -T db pg_dump -U stackmap stackmap | gzip > backup-$(date +%F).sql.gz
# fotos
docker run --rm -v stackmap-prod_avatars:/data -v "$PWD":/backup alpine tar czf /backup/avatars-$(date +%F).tgz -C /data .
```

Copie os arquivos para fora da VM (o seu computador, um bucket). Sem isso, perder a VM é perder tudo.

## Segurança: o que já está configurado

- Só o Nginx tem portas abertas; banco, API e web ficam na rede interna do Compose.
- O Nginx **sobrescreve** `X-Forwarded-For` com o IP real da conexão, senão qualquer pessoa forjaria o IP do rate limit.
- Segredos só em `.env.prod` (ignorado pelo Git) e no ambiente dos contêineres.
- API e web rodam como usuário `node`, não como root.

## O que ainda não existe

- Monitoramento e alertas (a rota `/health` da API existe e o Compose a usa).
- Backup automático (acima é manual).
- Envio de e-mail (o cadastro não verifica e-mail).
- CI que publica sozinho: o deploy é manual por SSH.
