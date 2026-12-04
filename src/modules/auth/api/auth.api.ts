import * as remote from './auth.http';
import { ApiError, env, mockOperation, type Credentials } from '@/api';
import { getMockProfile, mockLogin as loginFixture, mockRegister as registerFixture } from './auth.mock';
import type { LoginInput, RegisterInput, RegisterResult } from '../types/auth';

const mockLogin = (input: LoginInput): Promise<Credentials> => mockOperation('auth.login', () => loginFixture(input));
const mockRegister = (input: RegisterInput): Promise<RegisterResult> =>
    mockOperation('auth.register', () => {
        if (
            !input.username.trim() ||
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email.trim()) ||
            input.password.length < 6
        ) {
            throw new ApiError('Проверьте логин, email и пароль (не менее 6 символов).', 'validation');
        }
        return registerFixture(input);
    });
const mockGetSession = (credentials: Credentials): Promise<Credentials> =>
    mockOperation('auth.session', async () => {
        if (credentials.accessToken !== `demo-access:${credentials.userId}`)
            throw new ApiError('Войдите снова.', 'unauthorized');
        await getMockProfile(credentials.userId);
        return credentials;
    });
const mockRefreshSession = (credentials: Credentials): Promise<Credentials> =>
    mockOperation('auth.refresh', async () => {
        if (credentials.refreshToken !== `demo-refresh:${credentials.userId}`)
            throw new ApiError('Войдите снова.', 'unauthorized');
        await getMockProfile(credentials.userId);
        return { ...credentials, accessToken: `demo-access:${credentials.userId}` };
    });
const mockLogout = (): Promise<void> => mockOperation('auth.logout', () => undefined);

export const login = env.useMockApi ? mockLogin : remote.login;

export const register = env.useMockApi ? mockRegister : remote.register;

export const getSession = env.useMockApi ? mockGetSession : remote.getSession;

export const refreshSession = env.useMockApi ? mockRefreshSession : remote.refreshSession;

export const logout = env.useMockApi ? mockLogout : remote.logout;
