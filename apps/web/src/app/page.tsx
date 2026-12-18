import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-6 p-8 text-center">
      <h1 className="text-4xl font-semibold tracking-tight">Stackmap</h1>
      <p className="max-w-md text-muted-foreground">Mapeie seu stack e mostre seu nível em cada tecnologia.</p>
      <div className="flex gap-3">
        <Link href="/cadastro" className={buttonVariants({ size: "lg" })}>
          Criar conta
        </Link>
        <Link href="/login" className={buttonVariants({ variant: "outline", size: "lg" })}>
          Entrar
        </Link>
      </div>
    </main>
  );
}
