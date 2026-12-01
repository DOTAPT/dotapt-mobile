import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuthStore } from '@/modules/auth';
import { addFavorite, getFavorites, removeFavorite } from '../api/favorites.api';
export const useFavorites = () => {
    const userId = useAuthStore((state) => state.session?.userId);
    return useQuery({
        queryKey: ['private', userId, 'favorites'],
        queryFn: () => getFavorites(userId!),
        enabled: !!userId,
    });
};
export const useToggleFavorite = () => {
    const userId = useAuthStore((state) => state.session?.userId);
    const client = useQueryClient();
    return useMutation({
        mutationKey: ['private', userId, 'favorite-mutation'],
        mutationFn: ({ heroId, remove }: { heroId: number; remove: boolean }) =>
            remove ? removeFavorite(userId!, heroId) : addFavorite(userId!, heroId),
        onSuccess: (ids) => {
            if (useAuthStore.getState().session?.userId === userId)
                client.setQueryData(['private', userId, 'favorites'], ids);
        },
    });
};
