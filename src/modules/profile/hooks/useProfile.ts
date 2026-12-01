import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuthStore } from '@/modules/auth';
import { getProfile, updateProfile } from '../api/profile.api';
export const useProfile = () => {
    const userId = useAuthStore((state) => state.session?.userId);
    return useQuery({
        queryKey: ['private', userId, 'profile'],
        queryFn: () => getProfile(userId!),
        enabled: !!userId,
    });
};
export const useUpdateProfile = () => {
    const userId = useAuthStore((state) => state.session?.userId);
    const client = useQueryClient();
    return useMutation({
        mutationFn: (username: string) => updateProfile(userId!, username),
        onSuccess: (profile) => {
            if (useAuthStore.getState().session?.userId === userId)
                client.setQueryData(['private', userId, 'profile'], profile);
        },
    });
};
