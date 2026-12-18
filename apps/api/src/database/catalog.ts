import type { Category } from "@stackmap/shared";

// [nome, slug, categoria, ícone (slug do simple-icons; padrão = slug)]
// O ícone é só uma dica para o front: ainda não conferi cada slug no simple-icons.
type Entry = readonly [name: string, slug: string, category: Category, icon?: string];

const entries: Entry[] = [
  ["JavaScript", "javascript", "frontend"],
  ["TypeScript", "typescript", "frontend"],
  ["HTML", "html", "frontend", "html5"],
  ["CSS", "css", "frontend", "css3"],
  ["React", "react", "frontend"],
  ["Next.js", "nextjs", "frontend", "nextdotjs"],
  ["Vue.js", "vuejs", "frontend", "vuedotjs"],
  ["Angular", "angular", "frontend"],
  ["Svelte", "svelte", "frontend"],
  ["Tailwind CSS", "tailwindcss", "frontend"],
  ["Redux", "redux", "frontend"],
  ["Vite", "vite", "frontend"],

  ["Node.js", "nodejs", "backend"],
  ["NestJS", "nestjs", "backend"],
  ["Express", "express", "backend"],
  ["Python", "python", "backend"],
  ["Django", "django", "backend"],
  ["FastAPI", "fastapi", "backend"],
  ["Java", "java", "backend"],
  ["Spring", "spring", "backend"],
  ["C#", "csharp", "backend"],
  ["PHP", "php", "backend"],
  ["Laravel", "laravel", "backend"],
  ["Go", "go", "backend"],
  ["Rust", "rust", "backend"],
  ["GraphQL", "graphql", "backend"],

  ["PostgreSQL", "postgresql", "database"],
  ["MySQL", "mysql", "database"],
  ["MongoDB", "mongodb", "database"],
  ["Redis", "redis", "database"],
  ["SQLite", "sqlite", "database"],
  ["Oracle Database", "oracle-database", "database", "oracle"],
  ["Prisma", "prisma", "database"],
  ["Drizzle ORM", "drizzle-orm", "database", "drizzle"],

  ["Docker", "docker", "devops"],
  ["Git", "git", "devops"],
  ["GitHub Actions", "github-actions", "devops", "githubactions"],
  ["Linux", "linux", "devops"],
  ["Nginx", "nginx", "devops"],
  ["AWS", "aws", "devops", "amazonaws"],
  ["Azure", "azure", "devops", "microsoftazure"],
  ["Kubernetes", "kubernetes", "devops"],
  ["Terraform", "terraform", "devops"],

  ["React Native", "react-native", "mobile", "react"],
  ["Expo", "expo", "mobile"],
  ["Flutter", "flutter", "mobile"],
  ["Kotlin", "kotlin", "mobile"],
  ["Swift", "swift", "mobile"],

  ["Figma", "figma", "other"],
  ["Jest", "jest", "other"],
  ["Vitest", "vitest", "other"],
  ["Playwright", "playwright", "other"],
  ["n8n", "n8n", "other"],
  ["Power BI", "power-bi", "other", "powerbi"],
];

export const catalog = entries.map(([name, slug, category, icon]) => ({ name, slug, category, icon: icon ?? slug }));
