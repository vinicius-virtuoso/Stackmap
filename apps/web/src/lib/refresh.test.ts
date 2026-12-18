import { describe, expect, it, vi } from "vitest";
import { refreshOnce } from "./refresh";

const session = { user: {}, accessToken: "a2", accessTokenExpiresIn: 900, refreshToken: "r2", refreshTokenExpiresIn: 604800 };
const json = (status: number, body: unknown) => new Response(JSON.stringify(body), { status });
// cada teste usa um token diferente: o cache de renovações é por processo
let n = 0;
const token = () => `refresh-${n++}`;

describe("refreshOnce", () => {
  it("divide uma única chamada à API entre renovações simultâneas e seguintes", async () => {
    const doFetch = vi.fn(async () => json(200, session));
    const t = token();

    const [a, b] = await Promise.all([refreshOnce(t, null, doFetch as never), refreshOnce(t, null, doFetch as never)]);
    const later = await refreshOnce(t, null, doFetch as never);

    expect(doFetch).toHaveBeenCalledTimes(1);
    expect(a).toEqual({ kind: "ok", session });
    expect(b).toBe(a);
    expect(later).toBe(a);
  });

  it("sessão inválida vira 'invalid' e não fica em cache", async () => {
    const doFetch = vi.fn(async () => json(401, { code: "invalid_refresh_token", message: "x" }));
    const t = token();

    expect(await refreshOnce(t, null, doFetch as never)).toEqual({ kind: "invalid" });
    await refreshOnce(t, null, doFetch as never);
    expect(doFetch).toHaveBeenCalledTimes(2);
  });

  it("renovação em curso ou API fora do ar é passageira ('transient')", async () => {
    const inFlight = vi.fn(async () => json(401, { code: "refresh_in_flight", message: "x" }));
    expect(await refreshOnce(token(), null, inFlight as never)).toEqual({ kind: "transient" });

    const down = vi.fn(async () => {
      throw new Error("ECONNREFUSED");
    });
    expect(await refreshOnce(token(), null, down as never)).toEqual({ kind: "transient" });
  });

  it("repassa o IP do visitante para o rate limit da API", async () => {
    const doFetch = vi.fn<typeof fetch>(async () => json(200, session));
    await refreshOnce(token(), "203.0.113.7", doFetch);
    expect((doFetch.mock.calls[0]![1]!.headers as Record<string, string>)["x-forwarded-for"]).toBe("203.0.113.7");
  });
});
