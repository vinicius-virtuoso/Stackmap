import { Inject, Injectable, Logger, type OnModuleDestroy, type OnModuleInit } from "@nestjs/common";
import { lt } from "drizzle-orm";
import { DB, type Db } from "../database/db.js";
import { refreshTokens } from "../database/schema.js";

const EVERY_MS = 60 * 60 * 1000;
// margem depois do vencimento, só por folga de relógio
const GRACE_MS = 24 * 60 * 60 * 1000;

// Cada login e cada renovação criam uma linha em refresh_tokens; sem limpeza a tabela só cresce.
// Só apaga o que já venceu: um token vencido não funciona de qualquer jeito. Os revogados ainda válidos ficam,
// porque é a presença deles que permite detectar o reuso de um token roubado.
// shortcut: sem índice em expires_at (varredura da tabela a cada hora); criar um se a tabela passar de centenas de milhares de linhas.
@Injectable()
export class TokenCleanupService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger("TokenCleanup");
  private timer?: NodeJS.Timeout;

  constructor(@Inject(DB) private readonly db: Db) {}

  onModuleInit() {
    if (process.env.NODE_ENV === "test") return; // nos testes, purge() é chamado direto
    void this.run();
    this.timer = setInterval(() => void this.run(), EVERY_MS);
    this.timer.unref(); // não segura o processo aberto
  }

  onModuleDestroy() {
    clearInterval(this.timer);
  }

  async purge(now = new Date()) {
    const removed = await this.db
      .delete(refreshTokens)
      .where(lt(refreshTokens.expiresAt, new Date(now.getTime() - GRACE_MS)))
      .returning({ id: refreshTokens.id });
    return removed.length;
  }

  // vale para várias instâncias da API: apagar duas vezes o mesmo vencido é inofensivo
  private async run() {
    try {
      const count = await this.purge();
      if (count > 0) this.logger.log(`${count} sessões vencidas removidas`);
    } catch (error) {
      this.logger.warn(`falha na limpeza: ${error instanceof Error ? error.message : String(error)}`);
    }
  }
}
