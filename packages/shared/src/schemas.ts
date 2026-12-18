import { z } from "zod";
import { levelSchema } from "./enums";

export const emailSchema = z.string().trim().toLowerCase().pipe(z.email("E-mail inválido"));

// max 128 evita requisições gigantes no Argon2
export const passwordSchema = z
  .string()
  .min(8, "Mínimo de 8 caracteres")
  .max(128, "Máximo de 128 caracteres");

export const slugSchema = z
  .string()
  .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Use letras minúsculas, números e hífens")
  .min(3, "Mínimo de 3 caracteres")
  .max(30, "Máximo de 30 caracteres");

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Digite seu nome").max(80),
  email: emailSchema,
  password: passwordSchema,
});
export type RegisterInput = z.infer<typeof registerSchema>;

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "Digite sua senha"),
});
export type LoginInput = z.infer<typeof loginSchema>;

export const refreshSchema = z.object({ refreshToken: z.string().min(1) });
export type RefreshInput = z.infer<typeof refreshSchema>;

export const updateProfileSchema = z
  .object({
    name: z.string().trim().min(2).max(80),
    bio: z.string().trim().max(280),
    slug: slugSchema,
    isPublic: z.boolean(),
  })
  .partial();
export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;

export const addUserTechSchema = z.object({
  technologyId: z.uuid(),
  level: levelSchema,
  yearsExperience: z.number().int().min(0).max(50).default(0),
});
export type AddUserTechInput = z.infer<typeof addUserTechSchema>;

export const updateUserTechSchema = addUserTechSchema.omit({ technologyId: true }).partial();
export type UpdateUserTechInput = z.infer<typeof updateUserTechSchema>;