import { ApiError, httpClient } from '@/api';
import type { Recommendations } from '../types/counterpick';
type RecommendationsDto = {
    recommendations: {
        hero_id: number;
        hero_name: string;
        score: number;
        win_rate: number | null;
        pick_rate: number | null;
    }[];
    patch: string | null;
    fetched_at: string;
    source_updated_at: string | null;
};
export async function getRecommendations(ids: number[]): Promise<Recommendations> {
    if (!ids.length || ids.length > 5 || new Set(ids).size !== ids.length)
        throw new ApiError('Выберите от 1 до 5 разных героев.', 'validation');
    const { data } = await httpClient.post<RecommendationsDto>('/counterpicks/recommendations', {
        enemy_hero_ids: ids,
    });
    return {
        heroes: data.recommendations
            .filter((row) => !ids.includes(row.hero_id))
            .map((row) => ({
                heroId: row.hero_id,
                winRate: row.win_rate,
                pickRate: row.pick_rate,
                score: row.score,
            })),
        patch: data.patch,
        fetchedAt: data.fetched_at,
        sourceUpdatedAt: data.source_updated_at,
    };
}
