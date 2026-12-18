import { levels } from "@stackmap/shared";

export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 p-8 text-center">
      <h1 className="text-4xl font-semibold tracking-tight">Stackmap</h1>
      <p className="max-w-md text-muted-foreground">
        Mapeie seu stack e mostre seu nível em cada tecnologia.
      </p>
      {/* prova de que o pacote compartilhado funciona no web; sai na etapa de design */}
      <p className="text-sm text-muted-foreground">Níveis: {levels.join(" · ")}</p>
    </main>
  );
}
