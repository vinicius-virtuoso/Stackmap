import { Module } from "@nestjs/common";
import { APP_FILTER, APP_GUARD } from "@nestjs/core";
import { ThrottlerGuard, ThrottlerModule } from "@nestjs/throttler";
import { AuthModule } from "./auth/auth.module.js";
import { AvatarsModule } from "./avatars/avatars.module.js";
import { ErrorFilter } from "./common/error.filter.js";
import { DatabaseModule } from "./database/database.module.js";
import { HealthController } from "./health/health.controller.js";
import { MeTechnologiesModule } from "./me-technologies/me-technologies.module.js";
import { ProfilesModule } from "./profiles/profiles.module.js";
import { TechnologiesModule } from "./technologies/technologies.module.js";
import { UsersModule } from "./users/users.module.js";

@Module({
  // limite geral folgado; login, cadastro e refresh têm um limite próprio mais rígido
  imports: [
    ThrottlerModule.forRoot([{ ttl: 60_000, limit: 300 }]),
    DatabaseModule,
    AuthModule,
    AvatarsModule,
    UsersModule,
    TechnologiesModule,
    MeTechnologiesModule,
    ProfilesModule,
  ],
  controllers: [HealthController],
  providers: [
    { provide: APP_GUARD, useClass: ThrottlerGuard },
    { provide: APP_FILTER, useClass: ErrorFilter },
  ],
})
export class AppModule {}
