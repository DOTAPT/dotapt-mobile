import { env } from '../config/env';
import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';

export type Credentials = { accessToken: string; refreshToken: string; userId: string };
const key = env.useMockApi ? 'dotapt.session.v1' : 'dotapt.session.http.v1';
let webSession: Credentials | null = null;

export const credentialsStorage = {
    async read(): Promise<Credentials | null> {
        if (Platform.OS === 'web') return webSession;
        const value = await SecureStore.getItemAsync(key);
        if (!value) return null;
        let data: unknown;
        try {
            data = JSON.parse(value);
        } catch {
            await SecureStore.deleteItemAsync(key);
            return null;
        }
        if (
            typeof data !== 'object' ||
            !data ||
            !('accessToken' in data) ||
            !('refreshToken' in data) ||
            !('userId' in data) ||
            typeof data.accessToken !== 'string' ||
            typeof data.refreshToken !== 'string' ||
            typeof data.userId !== 'string'
        ) {
            await SecureStore.deleteItemAsync(key);
            return null;
        }
        return { accessToken: data.accessToken, refreshToken: data.refreshToken, userId: data.userId };
    },
    async write(value: Credentials) {
        if (Platform.OS === 'web') {
            webSession = value;
            return;
        }
        await SecureStore.setItemAsync(key, JSON.stringify(value));
    },
    async clear() {
        webSession = null;
        if (Platform.OS !== 'web') await SecureStore.deleteItemAsync(key);
    },
};
