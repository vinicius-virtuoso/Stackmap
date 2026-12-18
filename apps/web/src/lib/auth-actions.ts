"use server";

import { type AuthSession, loginSchema, registerSchema } from "@stackmap/shared";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { apiFetch } from "./api";
import type { AuthFormState } from "./auth-form-state";
import { REFRESH_COOKIE, applySession, clearSession } from "./session-cookies";

const clientIp = async () => (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() ?? null;
const text = (data: FormData, key: string) => String(data.get(key) ?? "");

function messageFor(status: number, fallback: string) {
  if (status === 429) return "Muitas tentativas. Aguarde um minuto e tente de novo.";
  if (status === 503) return "Serviço indisponível, tente de novo em instantes.";
  return fallback;
}

export async function loginAction(_prev: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const values = { email: text(formData, "email") };
  const parsed = loginSchema.safeParse({ email: values.email, password: text(formData, "password") });
  if (!parsed.success) return { fieldErrors: z.flattenError(parsed.error).fieldErrors, values };

  const res = await apiFetch<AuthSession>("/auth/login", { method: "POST", body: parsed.data, ip: await clientIp() });
  if (!res.ok) return { message: messageFor(res.status, res.error.message), values };

  applySession(await cookies(), res.data);
  redirect("/dashboard");
}

export async function registerAction(_prev: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const values = { name: text(formData, "name"), email: text(formData, "email") };
  const parsed = registerSchema.safeParse({ ...values, password: text(formData, "password") });
  if (!parsed.success) return { fieldErrors: z.flattenError(parsed.error).fieldErrors, values };

  const res = await apiFetch<AuthSession>("/auth/register", { method: "POST", body: parsed.data, ip: await clientIp() });
  if (!res.ok) {
    if (res.error.code === "email_taken") return { fieldErrors: { email: [res.error.message] }, values };
    return { message: messageFor(res.status, "Não foi possível criar a conta. Tente de novo."), values };
  }

  applySession(await cookies(), res.data);
  redirect("/dashboard");
}

export async function logoutAction() {
  const jar = await cookies();
  const refreshToken = jar.get(REFRESH_COOKIE)?.value;
  // revoga no servidor; se a API estiver fora, o cookie some do mesmo jeito e o token expira sozinho
  if (refreshToken) await apiFetch("/auth/logout", { method: "POST", body: { refreshToken }, ip: await clientIp() });
  clearSession(jar);
  redirect("/");
}
