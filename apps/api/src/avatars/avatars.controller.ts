import {
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpException,
  Param,
  Put,
  Req,
  Res,
  StreamableFile,
  UseGuards,
} from "@nestjs/common";
import { Throttle } from "@nestjs/throttler";
import type { Request, Response } from "express";
import { AuthGuard, CurrentUser } from "../auth/auth.guard.js";
import { AvatarsService } from "./avatars.service.js";

const MAX_BYTES = 2 * 1024 * 1024;
const TYPES = ["image/png", "image/jpeg", "image/webp"];

const tooLarge = () =>
  new HttpException({ code: "payload_too_large", message: "A foto deve ter no máximo 2 MB" }, 413);

// Lê o corpo cru com teto de tamanho. Os parsers do Express ignoram image/*, então o fluxo chega intacto aqui.
function readBody(req: Request): Promise<Buffer> {
  return new Promise((resolvePromise, reject) => {
    if (Number(req.headers["content-length"]) > MAX_BYTES) return reject(tooLarge());

    const chunks: Buffer[] = [];
    let size = 0;
    let failed = false;
    req.on("data", (chunk: Buffer) => {
      if (failed) return;
      size += chunk.length;
      if (size > MAX_BYTES) {
        failed = true;
        chunks.length = 0;
        reject(tooLarge());
      } else chunks.push(chunk);
    });
    req.on("end", () => !failed && resolvePromise(Buffer.concat(chunks)));
    req.on("error", reject);
  });
}

@Controller()
export class AvatarsController {
  constructor(private readonly avatars: AvatarsService) {}

  @Put("me/avatar")
  @UseGuards(AuthGuard)
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  async upload(@CurrentUser() user: { id: string }, @Req() req: Request) {
    const type = req.headers["content-type"]?.split(";")[0]?.trim().toLowerCase() ?? "";
    if (!TYPES.includes(type)) {
      throw new HttpException({ code: "unsupported_media_type", message: "Envie uma imagem PNG, JPG ou WebP" }, 415);
    }
    return this.avatars.set(user.id, await readBody(req));
  }

  @Delete("me/avatar")
  @HttpCode(204)
  @UseGuards(AuthGuard)
  remove(@CurrentUser() user: { id: string }) {
    return this.avatars.clear(user.id);
  }

  // Público: as fotos só têm nomes impossíveis de adivinhar (uuid + timestamp) e nunca mudam depois de criadas
  @Get("avatars/:file")
  async file(@Param("file") file: string, @Res({ passthrough: true }) res: Response) {
    const bytes = await this.avatars.read(file);
    res.set({
      "Content-Type": "image/webp",
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    });
    return new StreamableFile(bytes);
  }
}
