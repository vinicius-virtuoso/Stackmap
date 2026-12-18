// O drizzle embrulha o erro do driver em `cause`; o código 23505 é violação de unique
export function uniqueViolationConstraint(error: unknown): string | null {
  const e = (error as { cause?: unknown })?.cause ?? error;
  const { code, constraint } = (e ?? {}) as { code?: string; constraint?: string };
  return code === "23505" ? (constraint ?? "") : null;
}
