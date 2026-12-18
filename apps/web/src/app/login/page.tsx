import Link from "next/link";
import { AuthShell } from "@/components/auth/auth-shell";
import { LoginForm } from "@/components/auth/login-form";

export const metadata = { title: "Entrar · Stackmap" };

export default function LoginPage() {
  return (
    <AuthShell title="Entrar" lead="Volte para o seu mapa de tecnologias.">
      <LoginForm />
      <p className="text-sm text-muted-foreground">
        Ainda não tem conta?{" "}
        <Link href="/cadastro" className="font-medium text-foreground underline underline-offset-4">
          Criar conta
        </Link>
      </p>
    </AuthShell>
  );
}
