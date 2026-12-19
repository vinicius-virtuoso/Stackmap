import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { z } from "zod";

// Os scripts rodam com cwd em apps/api; o .env fica na raiz do monorepo.
// Em produção as variáveis vêm do ambiente e o arquivo não existe.
const envFile = resolve(process.cwd(), "../../.env");
if (existsSync(envFile)) process.loadEnvFile(envFile);

const schema = z
  .object({
    DATABASE_URL: z.url(),
    PORT: z.coerce.number().int().positive().default(3001),
    JWT_ACCESS_SECRET: z.string().min(32, "use pelo menos 32 caracteres"),
    // tentativas por minuto e por IP em login, cadastro e refresh
    AUTH_RATE_LIMIT: z.coerce.number().int().positive().default(10),
    // segredo que só o BFF conhece; o mesmo valor vai em BFF_SECRET do web. Obrigatório em produção.
    BFF_SECRET: z.string().min(32, "use pelo menos 32 caracteres").optional(),
    // quantos proxies existem entre o BFF e a API: 1 no Compose (BFF direto), 2 na Render (o balanceador dela soma um)
    TRUST_PROXY_HOPS: z.coerce.number().int().min(1).default(1),
  })
  .refine((e) => process.env.NODE_ENV !== "production" || e.BFF_SECRET, {
    path: ["BFF_SECRET"],
    message: "obrigatório em produção",
  });

export const env = schema.parse(process.env);
