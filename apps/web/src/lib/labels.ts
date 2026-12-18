import type { Category, Level } from "@stackmap/shared";

export const levelLabel: Record<Level, string> = {
  learning: "Aprendendo",
  basic: "Básico",
  intermediate: "Intermediário",
  advanced: "Avançado",
};

export const categoryLabel: Record<Category, string> = {
  frontend: "Front-end",
  backend: "Back-end",
  database: "Banco de dados",
  devops: "DevOps",
  mobile: "Mobile",
  other: "Outras",
};
