// Foto de perfil redonda; sem foto, as iniciais. Tamanho em px (a imagem vem recortada em 256x256).
export function Avatar({ name, src, size = 96 }: { name: string; src?: string | null; size?: number }) {
  const style = { width: size, height: size };
  const ring = "shrink-0 rounded-full border border-(--c-backend) shadow-[0_0_28px_-8px_var(--c-backend)]";

  if (src) {
    // eslint-disable-next-line @next/next/no-img-element -- imagem pequena e já otimizada pela API (WebP 256x256)
    return <img src={src} alt={`Foto de ${name}`} width={size} height={size} style={style} className={`${ring} object-cover`} />;
  }
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("");
  return (
    <span
      role="img"
      aria-label={`Sem foto de ${name}`}
      style={{ ...style, fontSize: size / 2.6 }}
      className={`${ring} display grid place-items-center bg-card text-muted-foreground`}
    >
      {initials || "?"}
    </span>
  );
}
