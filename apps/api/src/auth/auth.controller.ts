import { Body, Controller, HttpCode, Post } from "@nestjs/common";
import { Throttle } from "@nestjs/throttler";
import {
  type LoginInput,
  type RefreshInput,
  type RegisterInput,
  loginSchema,
  refreshSchema,
  registerSchema,
} from "@stackmap/shared";
import { ZodPipe } from "../common/zod.pipe.js";
import { env } from "../env.js";
import { AuthService } from "./auth.service.js";

// Freio contra força bruta: por IP (o BFF repassa o IP real do cliente)
const limit = Throttle({ default: { limit: env.AUTH_RATE_LIMIT, ttl: 60_000 } });

@Controller("auth")
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Post("register")
  @limit
  register(@Body(new ZodPipe(registerSchema)) body: RegisterInput) {
    return this.auth.register(body);
  }

  @Post("login")
  @HttpCode(200)
  @limit
  login(@Body(new ZodPipe(loginSchema)) body: LoginInput) {
    return this.auth.login(body);
  }

  @Post("refresh")
  @HttpCode(200)
  @limit
  refresh(@Body(new ZodPipe(refreshSchema)) body: RefreshInput) {
    return this.auth.refresh(body.refreshToken);
  }

  @Post("logout")
  @HttpCode(204)
  async logout(@Body(new ZodPipe(refreshSchema)) body: RefreshInput) {
    await this.auth.logout(body.refreshToken);
  }
}
