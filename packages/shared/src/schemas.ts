import { z } from "zod";
import { categorySchema, levelSchema } from "./enums";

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

const yearsSchema = z.number().int().min(0).max(50);

export const addUserTechSchema = z.object({
  technologyId: z.uuid(),
  level: levelSchema,
  yearsExperience: yearsSchema.default(0),
});
export type AddUserTechInput = z.infer<typeof addUserTechSchema>;

// Não derivar do schema de criação: o .default(0) dele sobrevive ao .partial() e zeraria os anos num PATCH parcial
export const updateUserTechSchema = z.object({
  level: levelSchema.optional(),
  yearsExperience: yearsSchema.optional(),
});
export type UpdateUserTechInput = z.infer<typeof updateUserTechSchema>;

export const reorderUserTechsSchema = z.object({
  ids: z
    .array(z.uuid())
    .max(200)
    .refine((ids) => new Set(ids).size === ids.length, "Ids repetidos"),
});
export type ReorderUserTechsInput = z.infer<typeof reorderUserTechsSchema>;

export const technologiesQuerySchema = z.object({ category: categorySchema.optional() });
export type TechnologiesQuery = z.infer<typeof technologiesQuerySchema>;