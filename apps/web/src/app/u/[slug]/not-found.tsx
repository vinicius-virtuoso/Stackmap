import Link from "next/link";

export default function ProfileNotFound() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-start justify-center gap-4 p-6">
      <h1 className="text-4xl font-medium tracking-tight">Perfil não encontrado</h1>
      <p className="text-muted-foreground">O endereço não existe ou o perfil é privado.</p>
      <Link href="/" className="text-primary underline-offset-4 hover:underline">
        Voltar ao Stackmap
      </Link>
    </main>
  );
}
