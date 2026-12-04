import { useEffect, type PropsWithChildren } from 'react';
import { AppState, Platform, StatusBar, StyleSheet } from 'react-native';
import { focusManager, onlineManager } from '@tanstack/react-query';
import { PersistQueryClientProvider } from '@tanstack/react-query-persist-client';
import NetInfo from '@react-native-community/netinfo';
import { useFonts } from 'expo-font';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { env, setSessionHandlers } from '@/api';
import { useAuthStore } from '@/modules/auth';
import { useDraftStore } from '@/modules/counterpicks';
import { Loading } from '@/shared/components/Feedback';
import { colors } from '@/styles';
import { publicCachePersister, queryClient, shouldPersistQuery } from './queryClient';

export const AppProviders = ({ children }: PropsWithChildren) => {
    const [fontsLoaded, fontError] = useFonts({ Inter: require('@/assets/fonts/Inter-VariableFont_opsz,wght.ttf') });
    useEffect(() => {
        const appState = AppState.addEventListener('change', (state) => {
            if (Platform.OS !== 'web') focusManager.setFocused(state === 'active');
        });
        const network = NetInfo.addEventListener((state) => {
            onlineManager.setOnline(env.useMockApi || state.isConnected !== false);
        });
        const auth = useAuthStore.subscribe((state, previous) => {
            if (state.session?.userId !== previous.session?.userId) {
                useDraftStore.getState().reset();
                const predicate = (query: { queryKey: readonly unknown[] }) =>
                    query.queryKey[0] === 'private' && query.queryKey[1] !== state.session?.userId;
                void queryClient.cancelQueries({ predicate }).then(() => queryClient.removeQueries({ predicate }));
            }
        });
        setSessionHandlers({
            expired: () =>
                useAuthStore.setState((state) => ({
                    session: null,
                    status: 'guest',
                    navigationVersion: state.navigationVersion + 1,
                    notice: 'Сессия завершена. Войдите снова.',
                })),
            renewed: (session) => {
                if (useAuthStore.getState().session?.userId === session.userId) useAuthStore.setState({ session });
            },
        });
        void useAuthStore.getState().restore();
        return () => {
            setSessionHandlers(undefined);
            appState.remove();
            network();
            auth();
        };
    }, []);
    return (
        <GestureHandlerRootView style={styles.root}>
            <SafeAreaProvider>
                <StatusBar barStyle="light-content" />
                <PersistQueryClientProvider
                    client={queryClient}
                    persistOptions={{
                        persister: publicCachePersister,
                        maxAge: 24 * 60 * 60 * 1000,
                        buster: 'dotapt-api-v2-' + env.apiUrl,
                        dehydrateOptions: {
                            shouldDehydrateQuery: shouldPersistQuery,
                        },
                    }}
                >
                    {fontsLoaded || fontError ? children : <Loading label="Загружаем шрифты…" />}
                </PersistQueryClientProvider>
            </SafeAreaProvider>
        </GestureHandlerRootView>
    );
};

const styles = StyleSheet.create({
    root: { flex: 1, backgroundColor: colors.background },
});
