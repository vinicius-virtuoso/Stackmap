import { mkdir, readFile, unlink, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { BadRequestException, Inject, Injectable, NotFoundException, UnauthorizedException } from "@nestjs/common";
import { eq } from "drizzle-orm";
import sharp from "sharp";
import { DB, type Db } from "../database/db.js";
import { users } from "../database/schema.js";
import { env } from "../env.js";
import { toPublicUser } from "../users/public-user.js";

const SIZE = 256;
const FORMATS = ["jpeg", "png", "webp"];
// <id do usuário>-<timestamp>.webp: o timestamp troca o endereço a cada upload, então o cache pode ser eterno
const FILE = /^[0-9a-f-]{36}-\d{10,}\.webp$/;
const PREFIX = "/avatars/";

@Injectable()
export class AvatarsService {
  private readonly dir = resolve(env.AVATARS_DIR);

  constructor(@Inject(DB) private readonly db: Db) {}

  // Nunca guarda o arquivo enviado: decodifica, recorta em quadrado e regrava em WebP.
  // Isso valida o conteúdo de verdade (não só o Content-Type) e descarta EXIF, inclusive GPS.
  async set(userId: string, input: Buffer) {
    let image: Buffer;
    try {
      const source = sharp(input, { limitInputPixels: 25_000_000 });
      const { format } = await source.metadata();
      if (!format || !FORMATS.includes(format)) throw new Error("formato não aceito");
      image = await source.rotate().resize(SIZE, SIZE, { fit: "cover" }).webp({ quality: 82 }).toBuffer();
    } catch {
      throw new BadRequestException({ code: "invalid_image", message: "Envie uma imagem PNG, JPG ou WebP válida" });
    }

    const name = `${userId}-${Date.now()}.webp`;
    await mkdir(this.dir, { recursive: true });
    await writeFile(join(this.dir, name), image);

    const previous = await this.currentUrl(userId);
    const [user] = await this.db.update(users).set({ avatarUrl: PREFIX + name }).where(eq(users.id, userId)).returning();
    if (!user) {
      await this.removeFile(PREFIX + name);
      throw new UnauthorizedException();
    }
    await this.removeFile(previous);
    return toPublicUser(user);
  }

  async clear(userId: string) {
    const previous = await this.currentUrl(userId);
    await this.db.update(users).set({ avatarUrl: null }).where(eq(users.id, userId));
    await this.removeFile(previous);
  }

  async read(file: string) {
    if (!FILE.test(file)) throw this.notFound();
    try {
      return await readFile(join(this.dir, file));
    } catch {
      throw this.notFound();
    }
  }

  private notFound() {
    return new NotFoundException({ code: "avatar_not_found", message: "Foto não encontrada" });
  }

  private async currentUrl(userId: string) {
    const [row] = await this.db.select({ url: users.avatarUrl }).from(users).where(eq(users.id, userId)).limit(1);
    return row?.url ?? null;
  }

  // só apaga arquivos que seguem o nosso padrão: um valor estranho no banco nunca vira caminho
  private async removeFile(url: string | null | undefined) {
    if (!url?.startsWith(PREFIX)) return;
    const name = url.slice(PREFIX.length);
    if (FILE.test(name)) await unlink(join(this.dir, name)).catch(() => undefined);
  }
}
