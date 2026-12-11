
export type BuildSummary = {
    id: string;
    heroId: number;
    name: string;
    won: boolean | null;
    patch: string | null;
};

export type BuildItem = {
    id: string;
    name: string;
    image: number | string;
    order?: number;
    time?: number;
};

export type BuildDetails = BuildSummary & {
    items: BuildItem[];
    matchHistory?: {
        abilities: { id: number; name: string | null; order: number }[];
        talents: { id: number; name: string | null; order: number }[];
    };
    abilities: { name: string; key: string; image: number; levels: number[] }[];
    talents: { level: number; left: string; right: string; selected: 'left' | 'right' }[];
};
