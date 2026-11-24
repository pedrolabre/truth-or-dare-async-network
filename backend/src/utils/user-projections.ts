export const publicUserSelect = {
  id: true,
  name: true,
  username: true,
  avatarUrl: true,
  isPrivate: true,
} as const;

export type PublicUserProjection = {
  id: string;
  name: string;
  username: string | null;
  avatarUrl: string | null;
  isPrivate: boolean;
};
