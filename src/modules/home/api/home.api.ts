import { isEmptyScenario, mockOperation } from '@/api';
export type HomeSummary = {
    daysSincePatch: number | null;
    patch: string | null;
    daysUntilTournament: number | null;
    tournament: string | null;
};
export const getHomeSummary = (): Promise<HomeSummary> =>
    mockOperation('home.summary', () =>
        isEmptyScenario()
            ? { daysSincePatch: null, patch: null, daysUntilTournament: null, tournament: null }
            : { daysSincePatch: 12, patch: '7.36c', daysUntilTournament: 103, tournament: 'TI 2025 · Копенгаген' },
    );
