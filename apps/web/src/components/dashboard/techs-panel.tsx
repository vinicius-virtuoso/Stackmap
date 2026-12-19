import type { Technology, UserTech } from "@stackmap/shared";
import { apiFetch } from "@/lib/api";
import { LevelLegend, TechTile, TileGrid } from "@/components/tech-tile";
import { requireToken } from "@/lib/session";
import { AddTechForm } from "./add-tech-form";
import { TechRow } from "./tech-row";

// Server component: busca catálogo e lista no servidor, o navegador nunca vê o token
export async function TechsPanel() {
  const token = await requireToken();
  const [mine, catalog] = await Promise.all([
    apiFetch<UserTech[]>("/me/technologies", { token }),
    apiFetch<Technology[]>("/technologies"),
  ]);
  if (!mine.ok || !catalog.ok) throw new Error(`API indisponível (${mine.status}/${catalog.status})`);

  const taken = new Set(mine.data.map((t) => t.technology.id));
  const available = catalog.data.filter((t) => !taken.has(t.id));

  return (
    <section aria-labelledby="techs-h" className="grid gap-6">
      <div className="grid gap-1">
        <h2 id="techs-h" className="text-2xl font-bold tracking-tight">
          Tecnologias do perfil
        </h2>
        <p className="text-muted-foreground">Elas aparecem no seu perfil público, na ordem abaixo.</p>
      </div>

      <div className="border bg-card p-4">
        <AddTechForm available={available} />
      </div>

      {mine.data.length > 0 && (
        <div className="grid gap-3">
          <p className="text-sm text-muted-foreground">Assim o seu perfil aparece:</p>
          <TileGrid>
            {mine.data.map((t, i) => (
              <TechTile key={t.id} name={t.technology.name} category={t.technology.category} level={t.level} years={t.yearsExperience} index={i} />
            ))}
          </TileGrid>
          <LevelLegend />
        </div>
      )}

      {mine.data.length === 0 ? (
        <p className="border border-dashed p-6 text-center text-muted-foreground">
          Nenhuma tecnologia ainda. Adicione a primeira acima.
        </p>
      ) : (
        <ul className="border bg-card">
          {mine.data.map((tech, i) => (
            <TechRow key={tech.id} tech={tech} first={i === 0} last={i === mine.data.length - 1} />
          ))}
        </ul>
      )}
    </section>
  );
}
