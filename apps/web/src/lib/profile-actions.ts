"use server";

import { updateProfileSchema } from "@stackmap/shared";
import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { apiFetch } from "./api";
import { ACCESS_COOKIE } from "./session-cookies";

type Values = { name: string; bio: string; slug: string; isPublic: boolean };
// `values` devolve o que foi digitado: o React 19 reseta o form após a ação, e sem isso um erro apagaria tudo
export type ProfileFormState = {
  fieldErrors?: Record<string, string[] | undefined>;
  message?: string;
  saved?: number;
  values?: Values;
};

export async function updateProfileAction(_prev: ProfileFormState, formData: FormData): Promise<ProfileFormState> {
  const values: Values = {
    name: String(formData.get("name") ?? ""),
    bio: String(formData.get("bio") ?? ""),
    slug: String(formData.get("slug") ?? "").trim().toLowerCase(),
    isPublic: formData.get("isPublic") === "on",
  };
  const parsed = updateProfileSchema.safeParse(values);
  if (!parsed.success) return { fieldErrors: z.flattenError(parsed.error).fieldErrors, values };

  const token = (await cookies()).get(ACCESS_COOKIE)?.value;
  if (!token) redirect("/login");
  const res = await apiFetch("/me", { method: "PATCH", body: parsed.data, token });
  if (!res.ok) {
    if (res.status === 401) redirect("/session/expired");
    if (res.error.code === "slug_taken") return { fieldErrors: { slug: [res.error.message] }, values };
    return { message: res.status === 503 ? "Serviço indisponível, tente de novo." : "Não foi possível salvar.", values };
  }
  revalidatePath("/dashboard");
  return { saved: Date.now(), values };
}
