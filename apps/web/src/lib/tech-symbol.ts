// Símbolo de 2 letras do bloco, como na tabela periódica: duas maiúsculas do nome (TypeScript → TS),
// senão a inicial e a letra seguinte (React → Re). Não é único: o nome sempre aparece junto.
export function techSymbol(name: string): string {
  const letters = name.replace(/[^A-Za-z]/g, "");
  const capitals = letters.match(/[A-Z]/g) ?? [];
  if (capitals.length >= 2) return capitals[0]! + capitals[1]!;
  return (letters[0] ?? "?").toUpperCase() + (letters[1] ?? "").toLowerCase();
}
