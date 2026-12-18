"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { registerAction } from "@/lib/auth-actions";
import type { AuthFormState } from "@/lib/auth-form-state";
import { Field } from "./field";

export function RegisterForm() {
  const [state, action, pending] = useActionState<AuthFormState, FormData>(registerAction, {});

  return (
    <form action={action} className="grid gap-4" noValidate>
      {state.message && (
        <p role="alert" className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {state.message}
        </p>
      )}
      <Field label="Nome" name="name" autoComplete="name" defaultValue={state.values?.name} error={state.fieldErrors?.name?.[0]} />
      <Field label="E-mail" name="email" type="email" autoComplete="email" defaultValue={state.values?.email} error={state.fieldErrors?.email?.[0]} />
      <Field label="Senha (mínimo de 8 caracteres)" name="password" type="password" autoComplete="new-password" error={state.fieldErrors?.password?.[0]} />
      <Button type="submit" disabled={pending}>
        {pending ? "Criando conta…" : "Criar conta"}
      </Button>
    </form>
  );
}
