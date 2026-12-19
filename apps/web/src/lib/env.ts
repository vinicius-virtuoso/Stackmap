// A API Nest é interna: só o servidor do Next fala com ela. Em produção, defina API_URL (rede do Compose).
export const API_URL = process.env.API_URL ?? "http://localhost:3001";

// Segredo que prova à API que a chamada vem do BFF (precisa ser igual ao BFF_SECRET dela). Vazio em desenvolvimento.
export const apiAuthHeader = (): Record<string, string> =>
  process.env.BFF_SECRET ? { "x-bff-secret": process.env.BFF_SECRET } : {};
