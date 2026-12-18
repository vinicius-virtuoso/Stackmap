import { ConflictException, Inject, Injectable, UnauthorizedException } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import type { LoginInput, RegisterInput } from "@stackmap/shared";
import { and, eq, isNull } from "drizzle-orm";
import { uniqueViolationConstraint } from "../common/pg-error.js";
import { DB, type Db } from "../database/db.js";
import { refreshTokens, users } from "../database/schema.js";
import { toPublicUser, type UserRow } from "../users/public-user.js";
import { dummyHash, hashPassword, verifyPassword } from "./password.js";
import { slugCandidate, slugify } from "./slug.js";
import {
  ACCESS_TTL_SECONDS,
  REFRESH_TTL_SECONDS,
  REUSE_GRACE_MS,
  hashToken,
  newRefreshToken,
} from "./tokens.js";

const invalidCredentials = () =>
  new UnauthorizedException({ code: "invalid_credentials", message: "E-mail ou senha incorretos" });
const invalidRefresh = () =>
  new UnauthorizedException({ code: "invalid_refresh_token", message: "Sessão inválida ou expirada" });

type RefreshOutcome =
  | { kind: "ok"; user: UserRow; refreshToken: string }
  | { kind: "invalid" }
  | { kind: "retry" }
  | { kind: "reuse" };

@Injectable()
export class AuthService {
  constructor(
    @Inject(DB) private readonly db: Db,
    private readonly jwt: JwtService,
  ) {}

  async register(input: RegisterInput) {
    const passwordHash = await hashPassword(input.password);
    const base = slugify(input.name);

    // o slug é único: se alguém pegar o mesmo entre a escolha e o insert, tenta de novo com sufixo
    for (let attempt = 0; attempt < 5; attempt++) {
      try {
        const [user] = await this.db
          .insert(users)
          .values({ email: input.email, name: input.name, passwordHash, slug: slugCandidate(base, attempt) })
          .returning();
        return this.issueSession(user!);
      } catch (error) {
        const constraint = uniqueViolationConstraint(error);
        if (constraint === null) throw error;
        if (constraint.includes("email")) {
          throw new ConflictException({ code: "email_taken", message: "Este e-mail já está cadastrado" });
        }
        if (!constraint.includes("slug")) throw error;
      }
    }
    throw new ConflictException({ code: "slug_unavailable", message: "Não foi possível gerar seu perfil, tente de novo" });
  }

  async login(input: LoginInput) {
    const [user] = await this.db.select().from(users).where(eq(users.email, input.email)).limit(1);
    // verifica sempre, mesmo sem usuário, para o tempo de resposta não revelar se o e-mail existe
    const valid = await verifyPassword(user?.passwordHash ?? (await dummyHash()), input.password);
    if (!user || !valid) throw invalidCredentials();
    return this.issueSession(user);
  }

  async refresh(token: string) {
    const tokenHash = hashToken(token);
    const now = new Date();

    const outcome = await this.db.transaction(async (tx): Promise<RefreshOutcome> => {
      // trava a linha: duas rotações simultâneas do mesmo token não passam juntas
      const [row] = await tx.select().from(refreshTokens).where(eq(refreshTokens.tokenHash, tokenHash)).for("update");
      if (!row) return { kind: "invalid" };

      if (row.revokedAt) {
        if (now.getTime() - row.revokedAt.getTime() <= REUSE_GRACE_MS) return { kind: "retry" };
        // token antigo reapresentado fora da janela: provável roubo, derruba todas as sessões
        await tx
          .update(refreshTokens)
          .set({ revokedAt: now })
          .where(and(eq(refreshTokens.userId, row.userId), isNull(refreshTokens.revokedAt)));
        return { kind: "reuse" };
      }
      if (row.expiresAt <= now) return { kind: "invalid" };

      const [user] = await tx.select().from(users).where(eq(users.id, row.userId)).limit(1);
      if (!user) return { kind: "invalid" };

      await tx.update(refreshTokens).set({ revokedAt: now }).where(eq(refreshTokens.id, row.id));
      const refreshToken = await this.storeRefreshToken(tx, user.id);
      return { kind: "ok", user, refreshToken };
    });

    if (outcome.kind === "ok") return this.buildSession(outcome.user, outcome.refreshToken);
    if (outcome.kind === "retry") {
      throw new UnauthorizedException({ code: "refresh_in_flight", message: "Sessão acabou de ser renovada, tente de novo" });
    }
    throw invalidRefresh();
  }

  async logout(token: string) {
    await this.db
      .update(refreshTokens)
      .set({ revokedAt: new Date() })
      .where(and(eq(refreshTokens.tokenHash, hashToken(token)), isNull(refreshTokens.revokedAt)));
  }

  private async issueSession(user: UserRow) {
    return this.buildSession(user, await this.storeRefreshToken(this.db, user.id));
  }

  private async buildSession(user: UserRow, refreshToken: string) {
    return {
      user: toPublicUser(user),
      accessToken: await this.jwt.signAsync({ sub: user.id }),
      accessTokenExpiresIn: ACCESS_TTL_SECONDS,
      refreshToken,
      refreshTokenExpiresIn: REFRESH_TTL_SECONDS,
    };
  }

  private async storeRefreshToken(db: Pick<Db, "insert">, userId: string) {
    const refreshToken = newRefreshToken();
    await db.insert(refreshTokens).values({
      userId,
      tokenHash: hashToken(refreshToken),
      expiresAt: new Date(Date.now() + REFRESH_TTL_SECONDS * 1000),
    });
    return refreshToken;
  }
}
