"use server";

import { type UserTech, addUserTechSchema, levelSchema, updateUserTechSchema } from "@stackmap/shared";
import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { type ApiResult, apiFetch } from "./api";
import { ACCESS_COOKIE } from "./session-cookies";

export type AddTechState = { error?: string; ok?: number };

// Toda ação confia só no cookie: o userId nunca vem do formulário, a API filtra pelo dono do token
async function call<T>(path: string, method: string, body?: unknown): Promise<ApiResult<T>> {
  const token = (await cookies()).get(ACCESS_COOKIE)?.value;
  if (!token) redirect("/login");
  const res = await apiFetch<T>(path, { method, body, token });
  if (!res.ok && res.status === 401) redirect("/session/expired");
  return res;
}

const refresh = () => revalidatePath("/dashboard");
// o id entra no caminho da URL: só aceita uuid
const idOf = (formData: FormData) => z.uuid().parse(formData.get("id"));

export async function addTechAction(_prev: AddTechState, formData: FormData): Promise<AddTechState> {
  const parsed = addUserTechSchema.safeParse({
    technologyId: formData.get("technologyId"),
    level: formData.get("level"),
    yearsExperience: Number(formData.get("yearsExperience") || 0),
  });
  if (!parsed.success) return { error: "Escolha uma tecnologia, um nível e anos entre 0 e 50." };

  const res = await call("/me/technologies", "POST", parsed.data);
  if (!res.ok) return { error: res.status === 503 ? "Serviço indisponível, tente de novo." : res.error.message };
  refresh();
  return { ok: Date.now() };
}

export async function updateTechAction(formData: FormData) {
  const id = idOf(formData);
  const parsed = updateUserTechSchema.safeParse({
    level: levelSchema.safeParse(formData.get("level")).data,
    yearsExperience: Number(formData.get("yearsExperience") ?? 0),
  });
  if (parsed.success) await call(`/me/technologies/${id}`, "PATCH", parsed.data);
  refresh();
}

export async function removeTechAction(formData: FormData) {
  await call(`/me/technologies/${idOf(formData)}`, "DELETE");
  refresh();
}

// Troca o item com o vizinho e manda a ordem inteira: a API aceita só a lista completa
export async function moveTechAction(formData: FormData) {
  const id = idOf(formData);
  const step = formData.get("direction") === "up" ? -1 : 1;
  const list = await call<UserTech[]>("/me/technologies", "GET");
  if (list.ok) {
    const ids = list.data.map((t) => t.id);
    const from = ids.indexOf(id);
    const to = from + step;
    if (from >= 0 && to >= 0 && to < ids.length) {
      [ids[from], ids[to]] = [ids[to]!, ids[from]!];
      await call("/me/technologies/order", "PUT", { ids });
    }
  }
  refresh();
}
