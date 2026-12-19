import { type Category, type Level, levels } from "@stackmap/shared";
import type { CSSProperties, ReactNode } from "react";
import { levelLabel } from "@/lib/labels";
import { techSymbol } from "@/lib/tech-symbol";

type Props = { name: string; category: Category; level: Level; years?: number; style?: CSSProperties };

function Bars({ level }: { level: Level }) {
  const on = levels.indexOf(level) + 1;
  return (
    <span className="bars" aria-hidden>
      {[1, 2, 3, 4].map((n) => (
        <i key={n} className={n <= on ? "on" : ""} />
      ))}
    </span>
  );
}

// Um <li>: use dentro de <TileGrid> ou <CircuitBoard>. O leitor de tela ouve nome, nível e anos; o visual é decorativo.
export function TechTile({ name, category, level, years = 0, style }: Props) {
  return (
    <li className="chip" data-c={category} data-l={level} style={style}>
      {years > 0 && (
        <span className="chip-years" aria-hidden>
          {years}a
        </span>
      )}
      <span className="chip-sym" aria-hidden>
        {techSymbol(name)}
      </span>
      <span className="chip-foot">
        <span className="chip-name">{name}</span>
        <Bars level={level} />
      </span>
      <span className="sr-only">
        , {levelLabel[level]}
        {years > 0 && `, ${years} ${years === 1 ? "ano" : "anos"}`}
      </span>
    </li>
  );
}

export function LevelLegend() {
  return (
    <ul className="flex flex-wrap gap-x-6 gap-y-2 font-mono text-xs text-muted-foreground" aria-label="Legenda dos níveis">
      {levels.map((l) => (
        <li key={l} className="flex items-center gap-2">
          <Bars level={l} />
          {levelLabel[l]}
        </li>
      ))}
    </ul>
  );
}

type GridProps = { children: ReactNode; large?: boolean; className?: string };

export function TileGrid({ children, large = false, className = "" }: GridProps) {
  const cols = large ? "grid-cols-[repeat(auto-fill,minmax(9rem,1fr))]" : "grid-cols-[repeat(auto-fill,minmax(7.5rem,1fr))]";
  return <ul className={`grid gap-3 ${cols} ${className}`}>{children}</ul>;
}

// Centros dos chips num quadro de 600x420, na ordem em que são ocupados
const SLOTS: [number, number][] = [
  [300, 52],
  [70, 210],
  [530, 210],
  [300, 368],
  [110, 66],
  [490, 66],
  [110, 354],
  [490, 354],
];
export const BOARD_MAX = SLOTS.length;

type BoardItem = { name: string; category: Category; level: Level; years?: number };

// Placa de circuito: o dono no centro, até 8 tecnologias ligadas a ele por trilhas em barramento
export function CircuitBoard({ items, center, hint }: { items: BoardItem[]; center: string; hint?: string }) {
  const placed = items.slice(0, BOARD_MAX).map((item, i) => ({ item, at: SLOTS[i]! }));
  return (
    <div className="board">
      <svg viewBox="0 0 600 420" preserveAspectRatio="none" aria-hidden>
        {placed.map(({ at: [x, y] }, i) => {
          const d = x === 300 ? `M300 210 V${y}` : y === 210 ? `M300 210 H${x}` : `M300 210 H${x} V${y}`;
          return (
            <g key={i}>
              <path d={d} className="trace" />
              <path d={d} className="pulse" pathLength={414} style={{ animationDelay: `${i * 0.35}s` }} />
            </g>
          );
        })}
      </svg>
      <div className="board-me">
        <b className="display text-[clamp(0.8rem,3.7cqw,1.35rem)] break-all">{center}</b>
        {hint && <small className="font-mono text-[clamp(0.5rem,1.8cqw,0.7rem)] text-muted-foreground">{hint}</small>}
      </div>
      <ul className="contents">
        {placed.map(({ item, at: [x, y] }) => (
          <TechTile
            key={item.name}
            {...item}
            // chip de 138x84,6 no quadro de 600x420 (23% de largura, proporção 124/76)
            style={{ left: `${((x - 69) / 6).toFixed(2)}%`, top: `${((y - 42.3) / 4.2).toFixed(2)}%` }}
          />
        ))}
      </ul>
    </div>
  );
}
