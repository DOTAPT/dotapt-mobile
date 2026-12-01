import { ApiError, mockOperation, type Credentials } from '@/api';
import { getMockProfile, mockLogin, mockRegister } from './auth.mock';
import type { LoginInput, RegisterInput, RegisterResult } from '../types/auth';

export const login = (input: LoginInput): Promise<Credentials> => mockOperation('auth.login', () => mockLogin(input));
export const register = (input: RegisterInput): Promise<RegisterResult> =>
    mockOperation('auth.register', () => {
        if (
            !input.username.trim() ||
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email.trim()) ||
            input.password.length < 6
        ) {
            throw new ApiError('Проверьте логин, email и пароль (не менее 6 символов).', 'validation');
        }
        return mockRegister(input);
    });
export const getSession = (credentials: Credentials): Promise<Credentials> =>
    mockOperation('auth.session', async () => {
        if (credentials.accessToken !== `demo-access:${credentials.userId}`)
            throw new ApiError('Войдите снова.', 'unauthorized');
        await getMockProfile(credentials.userId);
        return credentials;
    });
export const refreshSession = (credentials: Credentials): Promise<Credentials> =>
    mockOperation('auth.refresh', async () => {
        if (credentials.refreshToken !== `demo-refresh:${credentials.userId}`)
            throw new ApiError('Войдите снова.', 'unauthorized');
        await getMockProfile(credentials.userId);
        return { ...credentials, accessToken: `demo-access:${credentials.userId}` };
    });
export const logout = (): Promise<void> => mockOperation('auth.logout', () => undefined);
