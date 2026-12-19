"use client";

import { useActionState, useState } from "react";
import { Avatar } from "@/components/avatar";
import { Button } from "@/components/ui/button";
import { type AvatarState, removeAvatarAction, uploadAvatarAction } from "@/lib/avatar-actions";

// Use com `key={avatarUrl}`: ao salvar ou remover, o componente recomeça sem a prévia nem o arquivo escolhido
export function AvatarForm({ name, avatarUrl }: { name: string; avatarUrl: string | null }) {
  const [state, action, pending] = useActionState<AvatarState, FormData>(uploadAvatarAction, {});
  const [preview, setPreview] = useState<string | null>(null);

  return (
    <div className="flex flex-wrap items-center gap-5 border bg-card p-6">
      <Avatar name={name} src={preview ?? avatarUrl} size={88} />
      <div className="grid gap-3">
        <form action={action} className="flex flex-wrap items-center gap-3">
          <label htmlFor="avatar" className="sr-only">
            Foto de perfil
          </label>
          <input
            id="avatar"
            name="avatar"
            type="file"
            accept="image/png,image/jpeg,image/webp"
            required
            className="max-w-full text-sm file:mr-3 file:h-11 file:cursor-pointer file:rounded-lg file:border file:border-border file:bg-secondary file:px-3 file:text-sm file:text-foreground sm:file:h-8"
            onChange={(e) => {
              const file = e.currentTarget.files?.[0];
              setPreview((old) => {
                if (old) URL.revokeObjectURL(old);
                return file ? URL.createObjectURL(file) : null;
              });
            }}
          />
          <Button type="submit" className="max-sm:h-11" disabled={pending || !preview}>
            {pending ? "Enviando…" : "Salvar foto"}
          </Button>
        </form>
        {avatarUrl && (
          <form action={removeAvatarAction}>
            <Button type="submit" variant="ghost" className="max-sm:h-11">
              Remover foto
            </Button>
          </form>
        )}
        <p className="text-sm text-muted-foreground">PNG, JPG ou WebP, até 2 MB. A foto é recortada em quadrado.</p>
        {state.error && (
          <p role="alert" className="text-sm text-destructive">
            {state.error}
          </p>
        )}
      </div>
    </div>
  );
}
