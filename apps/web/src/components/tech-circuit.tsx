import { type Category, type Level, categories } from "@stackmap/shared";
import { type CSSProperties, Fragment } from "react";
import { TechTile } from "@/components/tech-tile";
import { categoryLabel } from "@/lib/labels";

type Item = { name: string; category: Category; level: Level; years?: number };

function chunk<T>(list: T[], size: number): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < list.length; i += size) out.push(list.slice(i, i + size));
  return out;
}

function Circuit({ items, center, perRow }: { items: Item[]; center: string; perRow: number }) {
  const lanes = categories.map((c) => ({ c, items: items.filter((i) => i.category === c) })).filter((l) => l.items.length > 0);
  let wire = 0;

  return (
    <div className="circuit-wrap">
      <div className="circuit-node">
        <span className="circuit-badge" aria-hidden>
          <svg width="22" height="20" viewBox="0 0 24 22">
            <rect x="5" y="2" width="14" height="14" rx="3" fill="none" stroke="var(--c-backend)" strokeWidth="2" />
            <rect x="9" y="6" width="6" height="6" rx="1" fill="var(--c-backend)" />
          </svg>
        </span>
        <div className="grid min-w-0">
          <b className="display truncate text-xl">{center}</b>
          <span className="font-mono text-xs text-muted-foreground">
            {items.length} {items.length === 1 ? "tecnologia" : "tecnologias"} · {lanes.length} {lanes.length === 1 ? "categoria" : "categorias"}
          </span>
        </div>
      </div>

      <ul className="circuit">
        {lanes.map(({ c, items: laneItems }) => (
          <Fragment key={c}>
            <li className="circuit-label" data-c={c}>
              {categoryLabel[c]}
            </li>
            {chunk(laneItems, perRow).map((row, r) => (
              <li key={`${c}-${r}`} className="circuit-row" data-c={c}>
                <ul className="circuit-chips">
                  {row.map((item, i) => (
                    <Fragment key={item.name}>
                      {i > 0 && <li className="wire" style={{ "--d": `${(wire++ % 6) * 0.4}s` } as CSSProperties} aria-hidden />}
                      <TechTile {...item} />
                    </Fragment>
                  ))}
                </ul>
              </li>
            ))}
          </Fragment>
        ))}
      </ul>
    </div>
  );
}

// Perfil como circuito: duas versões, com 2 chips por linha no celular e 4 nas telas maiores
export function TechCircuit({ items, center }: { items: Item[]; center: string }) {
  return (
    <>
      <div className="sm:hidden">
        <Circuit items={items} center={center} perRow={2} />
      </div>
      <div className="hidden sm:block">
        <Circuit items={items} center={center} perRow={4} />
      </div>
    </>
  );
}
