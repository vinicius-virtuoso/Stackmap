import { type ArgumentsHost, Catch, type ExceptionFilter, HttpException, Logger } from "@nestjs/common";
import type { Response } from "express";

type ErrorBody = { code: string; message: string; details?: unknown };

const codes: Record<number, string> = {
  400: "bad_request",
  401: "unauthorized",
  403: "forbidden",
  404: "not_found",
  409: "conflict",
  413: "payload_too_large",
  429: "too_many_requests",
};
const codeFor = (status: number) => codes[status] ?? (status >= 500 ? "internal_error" : "error");

function normalize(exception: unknown): { status: number; body: ErrorBody } {
  if (exception instanceof HttpException) {
    const status = exception.getStatus();
    const response = exception.getResponse();
    const fields = (typeof response === "object" ? response : {}) as Partial<ErrorBody> & { message?: string | string[] };

    // nossas exceções já trazem { code, message, details? }
    if (fields.code) {
      return { status, body: { code: fields.code, message: String(fields.message ?? ""), details: fields.details } };
    }
    if (status === 429) {
      return { status, body: { code: "too_many_requests", message: "Muitas tentativas, aguarde um pouco" } };
    }
    const raw = typeof response === "string" ? response : fields.message;
    return { status, body: { code: codeFor(status), message: Array.isArray(raw) ? raw.join("; ") : (raw ?? "Erro") } };
  }

  // erros do body-parser do Express (JSON malformado, corpo grande demais) trazem status 4xx
  const status = (exception as { status?: unknown } | null)?.status;
  if (typeof status === "number" && status >= 400 && status < 500) {
    return { status, body: { code: codeFor(status), message: "Requisição inválida" } };
  }

  return { status: 500, body: { code: "internal_error", message: "Erro interno do servidor" } };
}

// Todo erro sai como { code, message, details? }; detalhes internos nunca vazam em 500
@Catch()
export class ErrorFilter implements ExceptionFilter {
  private readonly logger = new Logger("Errors");

  catch(exception: unknown, host: ArgumentsHost) {
    const { status, body } = normalize(exception);
    if (status >= 500) this.logger.error(exception instanceof Error ? (exception.stack ?? exception.message) : String(exception));
    host.switchToHttp().getResponse<Response>().status(status).json(body);
  }
}
