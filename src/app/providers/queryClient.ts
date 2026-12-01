import AsyncStorage from '@react-native-async-storage/async-storage';
import { createAsyncStoragePersister } from '@tanstack/query-async-storage-persister';
import { QueryClient, type Query } from '@tanstack/react-query';
import { ApiError, env } from '@/api';

export const queryClient = new QueryClient({
    defaultOptions: {
        queries: {
            staleTime: 5 * 60 * 1000,
            gcTime: 24 * 60 * 60 * 1000,
            networkMode: env.useMockApi ? 'always' : 'online',
            retry: (count, error) => count < 1 && !(error instanceof ApiError && error.kind !== 'network'),
        },
        mutations: { retry: false, networkMode: env.useMockApi ? 'always' : 'online' },
    },
});

export const publicCachePersister = createAsyncStoragePersister({
    storage: AsyncStorage,
    key: `dotapt.public-cache.v1.${env.useMockApi ? 'mock' : 'http'}`,
    throttleTime: 1000,
});
export const shouldPersistQuery = (query: Query) => query.state.status === 'success' && query.queryKey[0] === 'public';
