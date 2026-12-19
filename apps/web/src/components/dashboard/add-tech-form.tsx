"use client";

import { type Technology, categories, levels } from "@stackmap/shared";
import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { categoryLabel, levelLabel } from "@/lib/labels";
import { type AddTechState, addTechAction } from "@/lib/tech-actions";
import { selectClass } from "./select-class";

// `available` já vem sem as tecnologias que o usuário adicionou
export function AddTechForm({ available }: { available: Technology[] }) {
  const [state, action, pending] = useActionState<AddTechState, FormData>(addTechAction, {});

  if (available.length === 0) return <p className="text-sm text-muted-foreground">Você já adicionou todo o catálogo.</p>;

  return (
    <form action={action} className="flex flex-wrap items-end gap-3">
      <div className="grid gap-1.5">
        <Label htmlFor="technologyId">Tecnologia</Label>
        <select id="technologyId" name="technologyId" required className={`${selectClass} min-w-48`}>
          {categories.map((c) => {
            const items = available.filter((t) => t.category === c);
            return items.length === 0 ? null : (
              <optgroup key={c} label={categoryLabel[c]}>
                {items.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </optgroup>
            );
          })}
        </select>
      </div>
      <div className="grid gap-1.5">
        <Label htmlFor="level">Nível</Label>
        <select id="level" name="level" defaultValue="learning" className={selectClass}>
          {levels.map((l) => (
            <option key={l} value={l}>
              {levelLabel[l]}
            </option>
          ))}
        </select>
      </div>
      <div className="grid gap-1.5">
        <Label htmlFor="yearsExperience">Anos</Label>
        <input id="yearsExperience" name="yearsExperience" type="number" min={0} max={50} defaultValue={0} className={`${selectClass} w-20`} />
      </div>
      <Button type="submit" size="lg" className="max-sm:h-11" disabled={pending}>
        {pending ? "Adicionando…" : "Adicionar tecnologia"}
      </Button>
      {state.error && (
        <p role="alert" className="basis-full text-sm text-destructive">
          {state.error}
        </p>
      )}
    </form>
  );
}
