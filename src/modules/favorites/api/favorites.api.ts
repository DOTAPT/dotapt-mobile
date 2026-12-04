import { env, isEmptyScenario, mockOperation } from '@/api';
import * as remote from './favorites.http';
import AsyncStorage from '@react-native-async-storage/async-storage';

const key = (userId: string) => `dotapt.demo-favorites.v1.${userId}`;
async function read(userId: string): Promise<number[]> {
    const saved = await AsyncStorage.getItem(key(userId));
    if (!saved) return userId === 'demo-1' ? [74, 14, 9, 11, 67] : [];
    const data: unknown = JSON.parse(saved);
    return Array.isArray(data) && data.every((item: unknown) => typeof item === 'number') ? data : [];
}
const mockGetFavorites = (userId: string): Promise<number[]> =>
    mockOperation('favorites.list', () => (isEmptyScenario() ? [] : read(userId)));
const mockAddFavorite = (userId: string, heroId: number): Promise<number[]> =>
    mockOperation('favorites.add', async () => {
        const ids = await read(userId);
        const next = Array.from(new Set([...ids, heroId]));
        await AsyncStorage.setItem(key(userId), JSON.stringify(next));
        return next;
    });
const mockRemoveFavorite = (userId: string, heroId: number): Promise<number[]> =>
    mockOperation('favorites.remove', async () => {
        const next = (await read(userId)).filter((id) => id !== heroId);
        await AsyncStorage.setItem(key(userId), JSON.stringify(next));
        return next;
    });

export const getFavorites = env.useMockApi ? mockGetFavorites : remote.getFavorites;

export const addFavorite = env.useMockApi ? mockAddFavorite : remote.addFavorite;

export const removeFavorite = env.useMockApi ? mockRemoveFavorite : remote.removeFavorite;
