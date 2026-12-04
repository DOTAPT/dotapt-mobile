import { env, isEmptyScenario, mockOperation } from '@/api';
import * as remote from './home.http';

export type HomeSummary = {
    daysSincePatch: number | null;
    patch: string | null;
    daysUntilTournament: number | null;
    tournament: string | null;
};
const mockGetHomeSummary = (): Promise<HomeSummary> =>
    mockOperation('home.summary', () =>
        isEmptyScenario()
            ? { daysSincePatch: null, patch: null, daysUntilTournament: null, tournament: null }
            : { daysSincePatch: 12, patch: '7.36c', daysUntilTournament: 103, tournament: 'TI 2025 · Копенгаген' },
    );

export const getHomeSummary = env.useMockApi ? mockGetHomeSummary : remote.getHomeSummary;
