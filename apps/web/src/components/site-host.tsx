import { Suspense } from "react";
import { siteOrigin } from "@/lib/site";

async function Host() {
  return (await siteOrigin()).host;
}

// O domínio em que o site está rodando. A reserva invisível ocupa o mesmo espaço e evita o texto pular quando o domínio chega.
export function SiteHost() {
  return (
    <Suspense fallback={<span className="invisible">stackmap.app</span>}>
      <Host />
    </Suspense>
  );
}
