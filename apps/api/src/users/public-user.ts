import type { users } from "../database/schema.js";

export type UserRow = typeof users.$inferSelect;

// Nunca devolver password_hash: toda resposta com usuário passa por aqui
export const toPublicUser = (u: UserRow) => ({
  id: u.id,
  email: u.email,
  name: u.name,
  slug: u.slug,
  bio: u.bio,
  avatarUrl: u.avatarUrl,
  isPublic: u.isPublic,
});
