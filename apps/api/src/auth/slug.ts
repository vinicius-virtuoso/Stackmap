import { randomBytes } from "node:crypto";

export function slugify(name: string) {
  const base = name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 24)
    .replace(/-+$/, "");
  return base.length >= 3 ? base : "user";
}

// tentativa 0 usa o slug limpo; as seguintes ganham um sufixo aleatório
export const slugCandidate = (base: string, attempt: number) =>
  attempt === 0 ? base : `${base}-${randomBytes(2).toString("hex")}`;
