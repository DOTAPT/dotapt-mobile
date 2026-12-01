import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Crypto from 'expo-crypto';
import { ApiError } from '@/api';
import type { UserProfile, RegisterInput, LoginInput } from '../types/auth';

type DemoAccount = UserProfile & { passwordDigest: string };
const key = 'dotapt.demo-accounts.v1';
let accounts: DemoAccount[] | undefined;
let initialization: Promise<DemoAccount[]> | undefined;
const digest = (value: string) => Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, value);

async function loadAccounts(): Promise<DemoAccount[]> {
    if (accounts) return accounts;
    if (initialization) return initialization;
    initialization = (async () => {
        const saved = await AsyncStorage.getItem(key);
        if (saved) {
            try {
                const data: unknown = JSON.parse(saved);
                if (
                    Array.isArray(data) &&
                    data.every(
                        (item: unknown) =>
                            typeof item === 'object' &&
                            item !== null &&
                            'id' in item &&
                            typeof item.id === 'string' &&
                            'username' in item &&
                            typeof item.username === 'string' &&
                            'email' in item &&
                            typeof item.email === 'string' &&
                            'passwordDigest' in item &&
                            typeof item.passwordDigest === 'string',
                    )
                ) {
                    accounts = data;
                    return accounts;
                }
            } catch {
                /* повреждённые demo-данные восстанавливаются из fixtures */
            }
        }
        const passwordDigest = await digest('Demo123!');
        accounts = [
            { id: 'demo-1', username: 'DotaPlayer_2025', email: 'player@dotapt.app', passwordDigest },
            { id: 'demo-2', username: 'SecondPlayer', email: 'second@dotapt.app', passwordDigest },
        ];
        await AsyncStorage.setItem(key, JSON.stringify(accounts));
        return accounts;
    })();
    try {
        return await initialization;
    } finally {
        initialization = undefined;
    }
}

const publicProfile = ({ id, username, email }: DemoAccount): UserProfile => ({ id, username, email });
export async function mockLogin({ identifier, password }: LoginInput) {
    const list = await loadAccounts();
    const normalized = identifier.trim().toLowerCase();
    const account = list.find(
        (user) => user.username.toLowerCase() === normalized || user.email.toLowerCase() === normalized,
    );
    if (!account || account.passwordDigest !== (await digest(password)))
        throw new ApiError('Неверный логин или пароль.', 'unauthorized');
    return { userId: account.id, accessToken: `demo-access:${account.id}`, refreshToken: `demo-refresh:${account.id}` };
}

export async function mockRegister(input: RegisterInput) {
    const list = await loadAccounts();
    if (
        list.some(
            (user) =>
                user.username.toLowerCase() === input.username.trim().toLowerCase() ||
                user.email.toLowerCase() === input.email.trim().toLowerCase(),
        )
    )
        throw new ApiError('Этот логин или email уже занят.', 'conflict');
    const account = {
        id: `demo-${Crypto.randomUUID()}`,
        username: input.username.trim(),
        email: input.email.trim(),
        passwordDigest: await digest(input.password),
    };
    const next = [...list, account];
    await AsyncStorage.setItem(key, JSON.stringify(next));
    accounts = next;
    return { userId: account.id, message: 'Аккаунт создан. Теперь войдите с вашими данными.' };
}

export async function getMockProfile(userId: string): Promise<UserProfile> {
    const account = (await loadAccounts()).find((user) => user.id === userId);
    if (!account) throw new ApiError('Сессия завершена. Войдите снова.', 'unauthorized');
    return publicProfile(account);
}

export async function updateMockProfile(userId: string, username: string): Promise<UserProfile> {
    const list = await loadAccounts();
    if (!username.trim() || username.trim().length > 32)
        throw new ApiError('Имя должно содержать от 1 до 32 символов.', 'validation');
    if (list.some((user) => user.id !== userId && user.username.toLowerCase() === username.trim().toLowerCase()))
        throw new ApiError('Это имя уже занято.', 'conflict');
    if (!list.some((user) => user.id === userId)) throw new ApiError('Войдите снова.', 'unauthorized');
    const next = list.map((user) => (user.id === userId ? { ...user, username: username.trim() } : user));
    await AsyncStorage.setItem(key, JSON.stringify(next));
    accounts = next;
    return getMockProfile(userId);
}
