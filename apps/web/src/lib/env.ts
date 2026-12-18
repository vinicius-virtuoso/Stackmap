// A API Nest é interna: só o servidor do Next fala com ela. Em produção, defina API_URL (rede do Compose).
export const API_URL = process.env.API_URL ?? "http://localhost:3001";
