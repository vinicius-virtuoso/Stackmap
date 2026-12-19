import { BadRequestException, Inject, Injectable, NotFoundException, UnauthorizedException } from "@nestjs/common";
import { eq } from "drizzle-orm";
import sharp from "sharp";
import { DB, type Db } from "../database/db.js";
import { avatars, users } from "../database/schema.js";
import { toPublicUser } from "../users/public-user.js";

const SIZE = 256;
const FORMATS = ["jpeg", "png", "webp"];
// <id do usuário>-<timestamp>.webp
const FILE = /^[0-9a-f-]{36}-\d{10,}\.webp$/;
const PREFIX = "/avatars/";

@Injectable()
export class AvatarsService {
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
    return this.db.transaction(async (tx) => {
      const [user] = await tx.update(users).set({ avatarUrl: PREFIX + name }).where(eq(users.id, userId)).returning();
      if (!user) throw new UnauthorizedException();
      await tx
        .insert(avatars)
        .values({ userId, name, data: image })
        .onConflictDoUpdate({ target: avatars.userId, set: { name, data: image, createdAt: new Date() } });
      return toPublicUser(user);
    });
  }

  async clear(userId: string) {
    await this.db.transaction(async (tx) => {
      await tx.delete(avatars).where(eq(avatars.userId, userId));
      await tx.update(users).set({ avatarUrl: null }).where(eq(users.id, userId));
    });
  }

  async read(file: string) {
    if (!FILE.test(file)) throw this.notFound();
    const [row] = await this.db.select({ data: avatars.data }).from(avatars).where(eq(avatars.name, file)).limit(1);
    if (!row) throw this.notFound();
    return row.data;
  }

  private notFound() {
    return new NotFoundException({ code: "avatar_not_found", message: "Foto não encontrada" });
  }
}
