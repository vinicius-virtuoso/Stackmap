import type { PublicProfile } from "@stackmap/shared";
import { Avatar } from "@/components/avatar";
import { SiteHost } from "@/components/site-host";
import { TechCircuit } from "@/components/tech-circuit";
import { LevelLegend } from "@/components/tech-tile";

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
      <div className="flex flex-wrap items-center gap-6">
        <Avatar name={p.name} src={p.avatarUrl} size={112} />
        <div className="grid min-w-0 flex-1 gap-3">
          <h1 className="display text-[clamp(2.25rem,6vw,3.75rem)]">{p.name}</h1>
          <p className="font-mono text-sm text-muted-foreground"><SiteHost />/u/{p.slug}</p>
          {p.bio && <p className="max-w-prose text-lg">{p.bio}</p>}
        </div>
      </div>

      {items.length === 0 ? (
        <p className="border border-dashed p-6 text-center text-muted-foreground">Nenhuma tecnologia no perfil ainda.</p>
      ) : (
        <>
          <TechCircuit items={items} center={p.slug} />
          <LevelLegend />
        </>
      )}
    </>
  );
}
