import { queryOptions, useQuery, useQueryClient } from '@tanstack/react-query';
import type { Hero } from '../types/hero';
import { getHero, getHeroes } from '../api/heroes.api';

export const heroesOptions = queryOptions({
    queryKey: ['public', 'heroes'],
    queryFn: getHeroes,
    staleTime: 6 * 60 * 60 * 1000,
});
export const useHeroes = () => useQuery(heroesOptions);
export const useHero = (id: number) => {
    const client = useQueryClient();
    return useQuery({
        queryKey: ['public', 'hero', id],
        queryFn: () => getHero(id),
        staleTime: 6 * 60 * 60 * 1000,
        initialData: () => client.getQueryData<Hero[]>(heroesOptions.queryKey)?.find((hero) => hero.id === id),
        initialDataUpdatedAt: () => client.getQueryState(heroesOptions.queryKey)?.dataUpdatedAt,
    });
};
