import { useQuery } from '@tanstack/react-query';
import { useAuthStore } from '@/modules/auth';
import { getBuild, getHeroBuilds } from '../api/builds.api';
export const useHeroBuilds = (heroId: number) => {
    const userId = useAuthStore((state) => state.session?.userId);
    return useQuery({
        queryKey: ['private', userId, 'builds', heroId],
        queryFn: () => getHeroBuilds(heroId),
        enabled: !!userId,
        staleTime: 60 * 60 * 1000,
    });
};
export const useBuild = (id: string) => {
    const userId = useAuthStore((state) => state.session?.userId);
    return useQuery({
        queryKey: ['private', userId, 'build', id],
        queryFn: () => getBuild(id),
        enabled: !!userId,
        staleTime: 60 * 60 * 1000,
    });
};
