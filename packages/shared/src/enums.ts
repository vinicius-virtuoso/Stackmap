import { z } from "zod";

export const levels = ["learning", "basic", "intermediate", "advanced"] as const;
export const levelSchema = z.enum(levels);
export type Level = z.infer<typeof levelSchema>;

export const categories = ["frontend", "backend", "database", "devops", "mobile", "other"] as const;
export const categorySchema = z.enum(categories);
export type Category = z.infer<typeof categorySchema>;