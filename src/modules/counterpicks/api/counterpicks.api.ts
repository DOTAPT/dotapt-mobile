import { env, ApiError, isEmptyScenario, mockOperation } from '@/api';
import * as remote from './counterpicks.http';

import type { Recommendations } from '../types/counterpick';
const mockGetRecommendations = (ids: number[]): Promise<Recommendations> =>
    mockOperation('counterpicks.recommend', () => {
        if (ids.length < 1 || ids.length > 5 || new Set(ids).size !== ids.length)
            throw new ApiError('Выберите от 1 до 5 разных героев.', 'validation');
        return {
            heroes: isEmptyScenario()
                ? []
                : [69, 60, 104, 108, 1, 25, 74]
                      .filter((id) => !ids.includes(id))
                      .slice(0, 4)
                      .map((heroId, index) => ({
                          heroId,
                          winRate: 54 - index,
                          pickRate: [8, 7, 11, 6][index],
                          score: 4 - index * 0.5,
                      })),
            patch: '7.36c',
            fetchedAt: new Date().toISOString(),
            sourceUpdatedAt: null,
        };
    });

export const getRecommendations = env.useMockApi ? mockGetRecommendations : remote.getRecommendations;
