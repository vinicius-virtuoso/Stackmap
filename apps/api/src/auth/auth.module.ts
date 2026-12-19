import { Global, Module } from "@nestjs/common";
import { JwtModule } from "@nestjs/jwt";
import { env } from "../env.js";
import { AuthController } from "./auth.controller.js";
import { AuthGuard } from "./auth.guard.js";
import { AuthService } from "./auth.service.js";
import { TokenCleanupService } from "./token-cleanup.service.js";
import { ACCESS_TTL_SECONDS } from "./tokens.js";

// Global para que qualquer módulo use o AuthGuard sem reimportar o JwtModule
@Global()
@Module({
  imports: [JwtModule.register({ secret: env.JWT_ACCESS_SECRET, signOptions: { expiresIn: ACCESS_TTL_SECONDS } })],
  controllers: [AuthController],
  providers: [AuthService, AuthGuard, TokenCleanupService],
  exports: [AuthGuard, JwtModule],
})
export class AuthModule {}
