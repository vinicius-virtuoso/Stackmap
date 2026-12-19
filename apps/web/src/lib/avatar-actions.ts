"use server";

import { revalidatePath } from "next/cache";
import { authedApi } from "./authed-api";

export type AvatarState = { error?: string; saved?: number };

const MAX_BYTES = 2 * 1024 * 1024;
const TYPES = ["image/png", "image/jpeg", "image/webp"];

export async function uploadAvatarAction(_prev: AvatarState, formData: FormData): Promise<AvatarState> {
  const file = formData.get("avatar");
  if (!(file instanceof File) || file.size === 0) return { error: "Escolha uma imagem." };
  if (!TYPES.includes(file.type)) return { error: "Use uma imagem PNG, JPG ou WebP." };
  if (file.size > MAX_BYTES) return { error: "A foto deve ter no máximo 2 MB." };

  const res = await authedApi("/me/avatar", {
    method: "PUT",
    raw: { bytes: new Uint8Array(await file.arrayBuffer()), type: file.type },
  });
  if (!res.ok) {
    if (res.status === 503) return { error: "Serviço indisponível, tente de novo." };
    if (res.status === 429) return { error: "Muitos envios. Aguarde um minuto e tente de novo." };
    return { error: res.error.message };
  }
  revalidatePath("/dashboard");
  return { saved: Date.now() };
}

export async function removeAvatarAction() {
  await authedApi("/me/avatar", { method: "DELETE" });
  revalidatePath("/dashboard");
}
