import { Controller, Get, Inject, NotFoundException, Param } from "@nestjs/common";
import { slugSchema } from "@stackmap/shared";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { ZodPipe } from "../common/zod.pipe.js";
import { DB, type Db } from "../database/db.js";
import { users } from "../database/schema.js";
import { MeTechnologiesService } from "../me-technologies/me-technologies.service.js";

// aceita /u/Vinicius igual a /u/vinicius
const slugPipe = new ZodPipe(z.string().toLowerCase().pipe(slugSchema));

// Público, sem login. Só expõe o que o dono quer mostrar: nunca e-mail nem ids internos.
@Controller("profiles")
export class ProfilesController {
  constructor(
    @Inject(DB) private readonly db: Db,
    private readonly techs: MeTechnologiesService,
  ) {}

  @Get(":slug")
  async get(@Param("slug", slugPipe) slug: string) {
    const [user] = await this.db
      .select({ id: users.id, name: users.name, slug: users.slug, bio: users.bio, avatarUrl: users.avatarUrl })
      .from(users)
      .where(and(eq(users.slug, slug), eq(users.isPublic, true)))
      .limit(1);

    // perfil privado e perfil inexistente respondem igual, para não revelar quem existe
    if (!user) throw new NotFoundException({ code: "profile_not_found", message: "Perfil não encontrado" });

    const technologies = (await this.techs.list(user.id)).map(({ technology, level, yearsExperience, position }) => ({
      technology,
      level,
      yearsExperience,
      position,
    }));
    return { name: user.name, slug: user.slug, bio: user.bio, avatarUrl: user.avatarUrl, technologies };
  }
}
