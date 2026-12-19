import { categories, levels } from "@stackmap/shared";
import { boolean, customType, integer, pgEnum, pgTable, text, timestamp, unique, uuid } from "drizzle-orm/pg-core";

const bytea = customType<{ data: Buffer; driverData: Buffer }>({ dataType: () => "bytea" });

export const levelEnum = pgEnum("level", levels);
export const categoryEnum = pgEnum("category", categories);

const createdAt = () => timestamp("created_at", { withTimezone: true }).notNull().defaultNow();

export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  bio: text("bio").notNull().default(""),
  avatarUrl: text("avatar_url"),
  isPublic: boolean("is_public").notNull().default(true),
  createdAt: createdAt(),
});

// Foto de perfil (WebP 256x256, ~10 KB) no próprio banco: hospedagem gratuita não tem disco persistente.
// Uma por pessoa; o nome leva um timestamp, então cada troca muda o endereço e o cache pode ser eterno.
export const avatars = pgTable("avatars", {
  userId: uuid("user_id").primaryKey().references(() => users.id, { onDelete: "cascade" }),
  name: text("name").notNull().unique(),
  data: bytea("data").notNull(),
  createdAt: createdAt(),
});

export const technologies = pgTable("technologies", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull().unique(),
  slug: text("slug").notNull().unique(),
  category: categoryEnum("category").notNull(),
  icon: text("icon"),
});

// o unique (user_id, technology_id) já serve de índice para buscar por user_id
export const userTechnologies = pgTable(
  "user_technologies",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    technologyId: uuid("technology_id").notNull().references(() => technologies.id, { onDelete: "cascade" }),
    level: levelEnum("level").notNull(),
    yearsExperience: integer("years_experience").notNull().default(0),
    position: integer("position").notNull().default(0),
  },
  (t) => [unique().on(t.userId, t.technologyId)],
);

export const refreshTokens = pgTable("refresh_tokens", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  tokenHash: text("token_hash").notNull().unique(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  revokedAt: timestamp("revoked_at", { withTimezone: true }),
  createdAt: createdAt(),
});
