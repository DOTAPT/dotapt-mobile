export type UserProfile = { id: string; username: string; email: string };
export type LoginInput = { identifier: string; password: string };
export type RegisterInput = { username: string; email: string; password: string };
export type RegisterResult = { userId: string; message: string };
