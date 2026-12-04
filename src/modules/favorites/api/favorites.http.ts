import { httpClient, userRequest } from '@/api';
export async function getFavorites(userId: string): Promise<number[]> {
    const { data } = await httpClient.get<{ heroes: { hero_id: number; details_available: boolean }[] }>(
        '/favorites',
        userRequest(userId),
    );
    return data.heroes.map((hero) => hero.hero_id);
}
export async function addFavorite(userId: string, heroId: number): Promise<number[]> {
    await httpClient.put('/favorites/' + heroId, undefined, userRequest(userId));
    return getFavorites(userId);
}
export async function removeFavorite(userId: string, heroId: number): Promise<number[]> {
    await httpClient.delete('/favorites/' + heroId, userRequest(userId));
    return getFavorites(userId);
}
