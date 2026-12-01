export type BuildSummary = { id: string; heroId: number; name: string; winRate: number | null; patch: string | null };
export type BuildItem = { id: string; name: string; image: number };
export type BuildDetails = BuildSummary & {
    items: BuildItem[];
    abilities: { name: string; key: string; image: number; levels: number[] }[];
    talents: { level: number; left: string; right: string; selected: 'left' | 'right' }[];
};
