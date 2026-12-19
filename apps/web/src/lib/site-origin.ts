// Descobre o endereço público do site a partir da própria requisição, então funciona em qualquer domínio
// (localhost, *.shardweb.app, domínio próprio) sem configurar nada. Só serve para exibir; nada de segurança depende disso.
export function resolveOrigin(hostHeader: string | null, protoHeader: string | null) {
  const host = (hostHeader ?? "").split(",")[0]!.trim().toLowerCase();
  const valid = /^[a-z0-9.-]+(:\d{1,5})?$/.test(host) ? host : "localhost:3000";
  const local = /^(localhost|127\.0\.0\.1)(:|$)/.test(valid);
  const proto = (protoHeader ?? "").split(",")[0]!.trim() === "http" || (!protoHeader && local) ? "http" : "https";
  return { host: valid, origin: `${proto}://${valid}` };
}
