import { create } from 'zustand';
import { ApiError, credentialsStorage, type Credentials } from '@/api';
import { getSession, logout } from '../api/auth.api';

type AuthState = {
    status: 'loading' | 'guest' | 'authenticated' | 'error';
    session: Credentials | null;
    bootstrapError: unknown;
    notice: string | null;
    navigationVersion: number;
    restore: () => Promise<void>;
    signIn: (session: Credentials) => Promise<void>;
    signOut: () => Promise<boolean>;
};

export const useAuthStore = create<AuthState>((set) => ({
    status: 'loading',
    session: null,
    bootstrapError: null,
    notice: null,
    navigationVersion: 0,
    restore: async () => {
        set({ status: 'loading', bootstrapError: null });
        try {
            const saved = await credentialsStorage.read();
            if (!saved) {
                set({ status: 'guest', session: null });
                return;
            }
            const session = await getSession(saved);
            set({ status: 'authenticated', session });
        } catch (error) {
            if (error instanceof ApiError && error.kind === 'unauthorized') {
                try {
                    await credentialsStorage.clear();
                    set({ status: 'guest', session: null });
                } catch (storageError) {
                    set({ status: 'error', session: null, bootstrapError: storageError });
                }
            } else {
                set({ status: 'error', session: null, bootstrapError: error });
            }
        }
    },
    signIn: async (session) => {
        await credentialsStorage.write(session);
        set({ session, status: 'authenticated', bootstrapError: null, notice: null });
    },
    signOut: async () => {
        let serverConfirmed = false;
        try {
            await logout();
            serverConfirmed = true;
        } catch {
            serverConfirmed = false;
        }
        await credentialsStorage.clear();
        set((state) => ({
            status: 'guest',
            session: null,
            bootstrapError: null,
            navigationVersion: state.navigationVersion + 1,
            notice: serverConfirmed ? null : 'Локальный выход выполнен. Серверный отзыв сессии не подтверждён.',
        }));
        return serverConfirmed;
    },
}));
