import { createHash, randomBytes } from "node:crypto";

export const ACCESS_TTL_SECONDS = 15 * 60;
export const REFRESH_TTL_SECONDS = 7 * 24 * 60 * 60;
// Depois de rotacionado, o token antigo ainda é "perdoado" por este tempo (requisições simultâneas do BFF)
export const REUSE_GRACE_MS = 10_000;

export const newRefreshToken = () => randomBytes(32).toString("base64url");

// O refresh é aleatório de 256 bits, então SHA-256 basta (não precisa de hash lento como senha)
export const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");
