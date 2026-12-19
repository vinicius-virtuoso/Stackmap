import { type CanActivate, type ExecutionContext, ForbiddenException, Injectable } from "@nestjs/common";
import type { Request } from "express";
import { env } from "../env.js";
import { bffAllows } from "./bff-secret.js";

// Só o BFF (o Next) pode chamar a API. Quando ela fica exposta na internet, isso impede que alguém a chame direto
// e forje o X-Forwarded-For para escapar do rate limit por IP.
@Injectable()
export class BffGuard implements CanActivate {
  canActivate(context: ExecutionContext) {
    const req = context.switchToHttp().getRequest<Request>();
    if (bffAllows(env.BFF_SECRET, req.path, req.headers["x-bff-secret"])) return true;
    throw new ForbiddenException({ code: "forbidden", message: "Acesso negado" });
  }
}
