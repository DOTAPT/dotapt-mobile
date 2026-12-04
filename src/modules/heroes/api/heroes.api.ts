import { env, ApiError, isEmptyScenario, mockOperation } from '@/api';
import * as remote from './heroes.http';

import { demoHeroes } from './heroes.mock';
import type { Hero } from '../types/hero';

const mockGetHeroes = (): Promise<Hero[]> => mockOperation('heroes.list', () => (isEmptyScenario() ? [] : demoHeroes));
const mockSearchHeroes = (name: string): Promise<Hero[]> =>
    mockOperation('heroes.search', () =>
        isEmptyScenario()
            ? []
            : demoHeroes.filter((hero) => hero.name.toLowerCase().includes(name.trim().toLowerCase())),
    );
const mockGetHero = (id: number): Promise<Hero> =>
    mockOperation('heroes.details', () => {
        const hero = demoHeroes.find((entry) => entry.id === id);
        if (!hero) throw new ApiError('Герой не найден.', 'not-found');
        return hero;
    });

export const getHeroes = env.useMockApi ? mockGetHeroes : remote.getHeroes;

export const searchHeroes = env.useMockApi ? mockSearchHeroes : remote.searchHeroes;

export const getHero = env.useMockApi ? mockGetHero : remote.getHero;
