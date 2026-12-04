import { ApiError, credentialsStorage, httpClient, publicHttpClient, renewSession, type Credentials } from '@/api';
import type { LoginInput, RegisterInput, RegisterResult } from '../types/auth';
type SessionDto = { valid: boolean; user_id: number };
type TokensDto = { access_token: string; refresh_token: string };
export async function login(input: LoginInput): Promise<Credentials> {
    const identifier = input.identifier.trim();
    const { data } = await publicHttpClient.post<TokensDto>('/auth/login', {
        ...(identifier.includes('@') ? { email: identifier } : { username: identifier }),
        password: input.password,
    });
    if (!data.access_token || !data.refresh_token)
        throw new ApiError('Сервер вернул неполную сессию.', 'configuration');
    const { data: session } = await publicHttpClient.get<SessionDto>('/auth/session', {
        headers: { Authorization: 'Bearer ' + data.access_token },
    });
    if (!session.valid || !Number.isInteger(session.user_id))
        throw new ApiError('Сессия не подтверждена.', 'unauthorized');
    return { accessToken: data.access_token, refreshToken: data.refresh_token, userId: String(session.user_id) };
}
export async function register(input: RegisterInput): Promise<RegisterResult> {
    const { data } = await publicHttpClient.post<{ user_id: number; message: string }>('/auth/register', {
        username: input.username.trim(),
        email: input.email.trim(),
        password: input.password,
    });
    return { userId: String(data.user_id), message: 'Аккаунт создан. Войдите с вашим логином или email.' };
}
export async function getSession(saved: Credentials): Promise<Credentials> {
    if (saved.accessToken.startsWith('demo-access:')) throw new ApiError('Войдите в аккаунт сервера.', 'unauthorized');
    const { data } = await httpClient.get<SessionDto>('/auth/session');
    if (!data.valid || String(data.user_id) !== saved.userId)
        throw new ApiError('Сессия не подтверждена.', 'unauthorized');
    return (await credentialsStorage.read()) ?? saved;
}
export const refreshSession = renewSession;
export async function logout(): Promise<void> {
    await httpClient.post('/auth/logout');
}
