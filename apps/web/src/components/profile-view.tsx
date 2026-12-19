import type { PublicProfile } from "@stackmap/shared";
import { BOARD_MAX, CircuitBoard, LevelLegend, TechTile, TileGrid } from "@/components/tech-tile";

// O perfil como as pessoas o veem. Usado pela página pública e pela pré-visualização do painel,
// para que as duas nunca fiquem diferentes.
export function ProfileView({ profile: p }: { profile: PublicProfile }) {
  const items = p.technologies.map((t) => ({
    name: t.technology.name,
    category: t.technology.category,
    level: t.level,
    years: t.yearsExperience,
  }));

  return (
    <>
      <div className="grid gap-3">
        <h1 className="display text-[clamp(2.25rem,6vw,3.75rem)]">{p.name}</h1>
        <p className="font-mono text-sm text-muted-foreground">stackmap.app/u/{p.slug}</p>
        {p.bio && <p className="max-w-prose text-lg">{p.bio}</p>}
      </div>

      {items.length === 0 ? (
        <p className="border border-dashed p-6 text-center text-muted-foreground">Nenhuma tecnologia no perfil ainda.</p>
      ) : (
        <>
          {/* até 8 tecnologias cabem na placa; acima disso, vira grade de chips */}
          {items.length <= BOARD_MAX ? (
            <div className="hidden sm:block">
              <CircuitBoard items={items} center={p.slug} hint={`/u/${p.slug}`} />
            </div>
          ) : null}
          <TileGrid large className={items.length <= BOARD_MAX ? "sm:hidden" : ""}>
            {items.map((t) => (
              <TechTile key={t.name} {...t} />
            ))}
          </TileGrid>
          <LevelLegend />
        </>
      )}
    </>
  );
}
