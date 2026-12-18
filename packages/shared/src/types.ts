// Formatos que a API devolve e o BFF consome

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

export type ApiError = { code: string; message: string; details?: unknown };
