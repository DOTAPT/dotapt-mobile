import AsyncStorage from '@react-native-async-storage/async-storage';
import { isEmptyScenario, mockOperation } from '@/api';

const key = (userId: string) => `dotapt.demo-favorites.v1.${userId}`;
async function read(userId: string): Promise<number[]> {
    const saved = await AsyncStorage.getItem(key(userId));
    if (!saved) return userId === 'demo-1' ? [74, 14, 9, 11, 67] : [];
    const data: unknown = JSON.parse(saved);
    return Array.isArray(data) && data.every((item: unknown) => typeof item === 'number') ? data : [];
}
export const getFavorites = (userId: string): Promise<number[]> =>
    mockOperation('favorites.list', () => (isEmptyScenario() ? [] : read(userId)));
export const addFavorite = (userId: string, heroId: number): Promise<number[]> =>
    mockOperation('favorites.add', async () => {
        const ids = await read(userId);
        const next = Array.from(new Set([...ids, heroId]));
        await AsyncStorage.setItem(key(userId), JSON.stringify(next));
        return next;
    });
export const removeFavorite = (userId: string, heroId: number): Promise<number[]> =>
    mockOperation('favorites.remove', async () => {
        const next = (await read(userId)).filter((id) => id !== heroId);
        await AsyncStorage.setItem(key(userId), JSON.stringify(next));
        return next;
    });
