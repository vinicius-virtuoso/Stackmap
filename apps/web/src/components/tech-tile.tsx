import { type Category, type Level, levels } from "@stackmap/shared";
import type { CSSProperties, ReactNode } from "react";
import { levelLabel } from "@/lib/labels";
import { techSymbol } from "@/lib/tech-symbol";

type Props = { name: string; category: Category; level: Level; years?: number; index?: number };

// Um <li>: use dentro de <TileGrid>. O leitor de tela ouve o nome, o nível e os anos; o visual é decorativo.
export function TechTile({ name, category, level, years = 0, index = 0 }: Props) {
  return (
    <li className="tile" data-c={category} data-l={level} style={{ "--i": index } as CSSProperties}>
      <span className="tile-dot" aria-hidden />
      {years > 0 && (
        <span className="tile-years" aria-hidden>
          {years}a
        </span>
      )}
      <span className="tile-sym" aria-hidden>
        {techSymbol(name)}
      </span>
      <span className="tile-name">{name}</span>
      <span className="sr-only">
        , {levelLabel[level]}
        {years > 0 && `, ${years} ${years === 1 ? "ano" : "anos"}`}
      </span>
    </li>
  );
}

export function LevelLegend() {
  return (
    <ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm" aria-label="Legenda dos níveis">
      {levels.map((l) => (
        <li key={l} className="flex items-center gap-2">
          <span className="tile size-5 shrink-0 p-0" data-c="other" data-l={l} aria-hidden />
          {levelLabel[l]}
        </li>
      ))}
    </ul>
  );
}

export function TileGrid({ children, intro = false, className = "" }: { children: ReactNode; intro?: boolean; className?: string }) {
  return (
    <ul className={`grid grid-cols-[repeat(auto-fill,minmax(5.25rem,1fr))] gap-2 ${intro ? "tiles-intro" : ""} ${className}`}>
      {children}
    </ul>
  );
}
