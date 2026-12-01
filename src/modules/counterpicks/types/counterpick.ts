export type Recommendation = { heroId: number; winRate: number | null; pickRate: number | null; score: number };
export type Recommendations = {
    heroes: Recommendation[];
    fetchedAt: string;
    sourceUpdatedAt: string | null;
    patch: string | null;
};
