// Formatos que a API devolve e o BFF consome
import type { Category, Level } from "./enums";

export type PublicUser = {
  id: string;
  email: string;
  name: string;
  slug: string;
  bio: string;
  avatarUrl: string | null;
  isPublic: boolean;
};

export type AuthSession = {
  user: PublicUser;
  accessToken: string;
  accessTokenExpiresIn: number;
  refreshToken: string;
  refreshTokenExpiresIn: number;
};

export type Technology = { id: string; name: string; slug: string; category: Category; icon: string | null };

export type UserTech = {
  id: string;
  level: Level;
  yearsExperience: number;
  position: number;
  technology: Technology;
};

export type PublicProfile = {
  name: string;
  slug: string;
  bio: string;
  avatarUrl: string | null;
  technologies: Omit<UserTech, "id">[];
};

export type ApiError = { code: string; message: string; details?: unknown };
