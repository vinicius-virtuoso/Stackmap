import Link from "next/link";
import { AuthShell } from "@/components/auth/auth-shell";
import { RegisterForm } from "@/components/auth/register-form";

export const metadata = { title: "Criar conta · Stackmap" };

export default function RegisterPage() {
  return (
    <AuthShell title="Criar conta" lead="Leva um minuto: e-mail, senha e um nome para o seu link.">
      <RegisterForm />
      <p className="text-sm text-muted-foreground">
        Já tem conta?{" "}
        <Link href="/login" className="font-medium text-foreground underline underline-offset-4">
          Entrar
        </Link>
      </p>
    </AuthShell>
  );
}
