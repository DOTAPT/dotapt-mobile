
import { httpClient } from '@/api';
import type { BuildDetails, BuildSummary } from '../types/build';

type BuildSummaryDto = {
    id: string;
    name: string;
    patch?: string | null;
    won?: boolean | null;
};

type BuildListDto = {
    hero_id: number;
    patch: string | null;
    builds: BuildSummaryDto[];
};

type UpgradeDto = { id: number; name: string | null; order: number };

type BuildDto = BuildSummaryDto & {
    hero_id: number;
    items: { id: string; order: number; time: number }[];
    abilities: UpgradeDto[];
    talents: UpgradeDto[];
};

export async function getHeroBuilds(heroId: number): Promise<BuildSummary[]> {
    const { data } = await httpClient.get<BuildListDto>('/heroes/' + heroId + '/builds');

    return data.builds.map((build) => ({
        id: build.id,
        name: build.name,
        heroId: data.hero_id,
        patch: build.patch === undefined ? data.patch : build.patch,
        won: build.won ?? null,
    }));
}

export async function getBuild(id: string): Promise<BuildDetails> {
    const { data } = await httpClient.get<BuildDto>('/builds/' + encodeURIComponent(id));

    return {
        id: data.id,
        name: data.name,
        heroId: data.hero_id,
        patch: data.patch ?? null,
        won: data.won ?? null,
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
