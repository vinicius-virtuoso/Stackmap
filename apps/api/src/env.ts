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
});

export const env = schema.parse(process.env);
