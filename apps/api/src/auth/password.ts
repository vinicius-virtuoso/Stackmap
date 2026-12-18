import { hash, verify } from "@node-rs/argon2";

// Argon2id é o padrão da lib, com parâmetros no mínimo recomendado pela OWASP
export const hashPassword = (password: string) => hash(password);

export async function verifyPassword(passwordHash: string, password: string) {
  try {
    return await verify(passwordHash, password);
  } catch {
    return false;
  }
}

// Usado quando o e-mail não existe, para o login gastar o mesmo tempo e não revelar quais e-mails existem
let dummy: Promise<string> | undefined;
export const dummyHash = () => (dummy ??= hash("senha-que-nunca-sera-usada"));
