"use client";

import type { PublicUser } from "@stackmap/shared";
import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { type ProfileFormState, updateProfileAction } from "@/lib/profile-actions";
import { selectClass } from "./select-class";

export function ProfileForm({ user }: { user: PublicUser }) {
  const [state, action, pending] = useActionState<ProfileFormState, FormData>(updateProfileAction, {});
  const err = (k: string) => state.fieldErrors?.[k]?.[0];
  const v = state.values ?? user;

  return (
    <form action={action} className="grid gap-4 border bg-card p-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <Text name="name" label="Nome" defaultValue={v.name} error={err("name")} />
        <Text name="slug" label="Endereço do perfil" defaultValue={v.slug} error={err("slug")} hint="3 a 30 letras minúsculas, números e hífens" />
      </div>
      <div className="grid gap-1.5">
        <Label htmlFor="bio">Bio</Label>
        <textarea
          id="bio"
          name="bio"
          rows={3}
          maxLength={280}
          defaultValue={v.bio}
          aria-invalid={err("bio") ? true : undefined}
          className={`${selectClass} h-auto py-2`}
        />
        {err("bio") && <p className="text-sm text-destructive">{err("bio")}</p>}
      </div>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="isPublic" defaultChecked={v.isPublic} className="size-4 accent-primary" />
        Perfil público (qualquer pessoa com o link pode ver)
      </label>
      <div className="flex items-center gap-4">
        <Button type="submit" size="lg" className="max-sm:h-11" disabled={pending}>
          {pending ? "Salvando…" : "Salvar perfil"}
        </Button>
        {state.saved && !pending && <p role="status" className="text-sm text-muted-foreground">Salvo.</p>}
        {state.message && <p role="alert" className="text-sm text-destructive">{state.message}</p>}
      </div>
    </form>
  );
}

function Text({ name, label, defaultValue, error, hint }: { name: string; label: string; defaultValue: string; error?: string; hint?: string }) {
  const msg = error ?? hint;
  return (
    <div className="grid gap-1.5">
      <Label htmlFor={name}>{label}</Label>
      <Input
        id={name}
        name={name}
        defaultValue={defaultValue}
        required
        aria-invalid={error ? true : undefined}
        aria-describedby={msg ? `${name}-msg` : undefined}
      />
      {msg && (
        <p id={`${name}-msg`} className={`text-sm ${error ? "text-destructive" : "text-muted-foreground"}`}>
          {msg}
        </p>
      )}
    </div>
  );
}
