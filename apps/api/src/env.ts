import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { z } from "zod";

// Os scripts rodam com cwd em apps/api; o .env fica na raiz do monorepo.
// Em produção as variáveis vêm do ambiente e o arquivo não existe.
const envFile = resolve(process.cwd(), "../../.env");
if (existsSync(envFile)) process.loadEnvFile(envFile);

const schema = z.object({
  DATABASE_URL: z.url(),
  PORT: z.coerce.number().int().positive().default(3001),
  JWT_ACCESS_SECRET: z.string().min(32, "use pelo menos 32 caracteres"),
  // tentativas por minuto e por IP em login, cadastro e refresh
  AUTH_RATE_LIMIT: z.coerce.number().int().positive().default(10),
  // pasta das fotos de perfil; em produção precisa ser um volume persistente
  AVATARS_DIR: z.string().min(1).default("data/avatars"),
});

export const env = schema.parse(process.env);
