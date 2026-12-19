"use client";

import { type UserTech, levels } from "@stackmap/shared";
import { Button } from "@/components/ui/button";
import { categoryLabel, levelLabel } from "@/lib/labels";
import { moveTechAction, removeTechAction, updateTechAction } from "@/lib/tech-actions";
import { selectClass } from "./select-class";

type Props = { tech: UserTech; first: boolean; last: boolean };

export function TechRow({ tech, first, last }: Props) {
  const name = tech.technology.name;
  // salva ao trocar o nível e ao sair do campo de anos (só se mudou)
  const submit = (form: HTMLFormElement | null) => form?.requestSubmit();

  return (
    <li className="flex flex-wrap items-center gap-3 border-b px-4 py-3 last:border-b-0">
      <div className="mr-auto min-w-40">
        <p className="font-medium">{name}</p>
        <p className="text-sm text-muted-foreground">{categoryLabel[tech.technology.category]}</p>
      </div>

      <form action={updateTechAction} className="flex items-center gap-2">
        <input type="hidden" name="id" value={tech.id} />
        <select
          name="level"
          aria-label={`Nível em ${name}`}
          defaultValue={tech.level}
          className={selectClass}
          onChange={(e) => submit(e.currentTarget.form)}
        >
          {levels.map((l) => (
            <option key={l} value={l}>
              {levelLabel[l]}
            </option>
          ))}
        </select>
        <input
          type="number"
          name="yearsExperience"
          aria-label={`Anos de experiência em ${name}`}
          min={0}
          max={50}
          defaultValue={tech.yearsExperience}
          className={`${selectClass} w-16`}
          onBlur={(e) => {
            if (e.currentTarget.value !== String(tech.yearsExperience)) submit(e.currentTarget.form);
          }}
        />
        <span className="text-sm text-muted-foreground" aria-hidden>
          anos
        </span>
      </form>

      <div className="flex items-center gap-1">
        {(["up", "down"] as const).map((direction) => (
          <form key={direction} action={moveTechAction}>
            <input type="hidden" name="id" value={tech.id} />
            <input type="hidden" name="direction" value={direction} />
            <Button
              type="submit"
              variant="outline"
              size="icon"
              className="max-sm:size-11"
              disabled={direction === "up" ? first : last}
              aria-label={`Mover ${name} para ${direction === "up" ? "cima" : "baixo"}`}
            >
              <span aria-hidden>{direction === "up" ? "↑" : "↓"}</span>
            </Button>
          </form>
        ))}
        <form action={removeTechAction}>
          <input type="hidden" name="id" value={tech.id} />
          <Button type="submit" variant="destructive" className="max-sm:h-11" aria-label={`Remover ${name}`}>
            Remover
          </Button>
        </form>
      </div>
    </li>
  );
}
