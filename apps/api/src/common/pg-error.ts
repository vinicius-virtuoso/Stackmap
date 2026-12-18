// O drizzle embrulha o erro do driver em `cause`; lemos o código SQLSTATE dele
function pgError(error: unknown): { code?: string; constraint?: string } {
  return ((error as { cause?: unknown })?.cause ?? error ?? {}) as { code?: string; constraint?: string };
}

// 23505: violação de unique. Devolve o nome da constraint, ou null se o erro for outro
export function uniqueViolationConstraint(error: unknown): string | null {
  const { code, constraint } = pgError(error);
  return code === "23505" ? (constraint ?? "") : null;
}

// 23503: chave estrangeira apontando para algo que não existe
export const isForeignKeyViolation = (error: unknown) => pgError(error).code === "23503";
