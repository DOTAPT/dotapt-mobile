import { ApiError, isEmptyScenario, mockOperation } from '@/api';
import { demoHeroes } from './heroes.mock';
import type { Hero } from '../types/hero';

export const getHeroes = (): Promise<Hero[]> =>
    mockOperation('heroes.list', () => (isEmptyScenario() ? [] : demoHeroes));
export const searchHeroes = (name: string): Promise<Hero[]> =>
    mockOperation('heroes.search', () =>
        isEmptyScenario()
            ? []
            : demoHeroes.filter((hero) => hero.name.toLowerCase().includes(name.trim().toLowerCase())),
    );
export const getHero = (id: number): Promise<Hero> =>
    mockOperation('heroes.details', () => {
        const hero = demoHeroes.find((entry) => entry.id === id);
        if (!hero) throw new ApiError('Герой не найден.', 'not-found');
        return hero;
    });
