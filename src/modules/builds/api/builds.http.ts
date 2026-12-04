import { httpClient } from '@/api';
import type { BuildDetails, BuildSummary } from '../types/build';
type BuildListDto = { hero_id: number; patch: string | null; builds: { id: string; name: string }[] };
type UpgradeDto = { id: number; name: string | null; order: number };
type BuildDto = {
    id: string;
    name: string;
    hero_id: number;
    patch: string | null;
    items: { id: string; order: number; time: number }[];
    abilities: UpgradeDto[];
    talents: UpgradeDto[];
};
export async function getHeroBuilds(heroId: number): Promise<BuildSummary[]> {
    const { data } = await httpClient.get<BuildListDto>('/heroes/' + heroId + '/builds');
    return data.builds.map((build) => ({ ...build, heroId: data.hero_id, patch: data.patch, winRate: null }));
}
export async function getBuild(id: string): Promise<BuildDetails> {
    const { data } = await httpClient.get<BuildDto>('/builds/' + encodeURIComponent(id));
    return {
        id: data.id,
        name: data.name,
        heroId: data.hero_id,
        patch: data.patch,
        winRate: null,
        items: [...data.items]
            .sort((a, b) => a.order - b.order)
            .map((item) => ({
                ...item,
                name: item.id.replace(/_/g, ' '),
                image:
                    'https://cdn.cloudflare.steamstatic.com/apps/dota2/images/dota_react/items/' +
                    encodeURIComponent(item.id) +
                    '.png',
            })),
        abilities: [],
        talents: [],
        matchHistory: {
            abilities: [...data.abilities].sort((a, b) => a.order - b.order),
            talents: [...data.talents].sort((a, b) => a.order - b.order),
        },
    };
}
