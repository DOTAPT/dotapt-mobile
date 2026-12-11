import { useRoute, type RouteProp } from '@react-navigation/native';
import { StyleSheet, View } from 'react-native';
import { useIsMutating } from '@tanstack/react-query';
import type { SectionStackParamList } from '@/app/navigation/types';
import { useAuthStore, AuthPrompt } from '@/modules/auth';
import { useHeroBuilds } from '@/modules/builds';
import { useDraftStore } from '@/modules/counterpicks';
import { useFavorites, useToggleFavorite } from '@/modules/favorites';
import { errorMessage } from '@/api';
import { Screen } from '@/shared/components/Screen';
import { Header } from '@/shared/components/Header';
import { EmptyState, ErrorState, Loading, Notice, RefreshStatus } from '@/shared/components/Feedback';
import { Icon, IconButton, Panel, Text } from '@/shared/ui';
import { useRootNavigation, useSectionNavigation } from '@/shared/hooks/useAppNavigation';
import { colors } from '@/styles';
import { useHero } from '../hooks/useHeroes';
import { HeroImage } from '../components/HeroImage';
export const HeroScreen = () => {
    const {
        params: { heroId },
    } = useRoute<RouteProp<SectionStackParamList, 'Hero'>>();
    const navigation = useSectionNavigation(),
        root = useRootNavigation();
    const session = useAuthStore((state) => state.session);
    const query = useHero(heroId),
        builds = useHeroBuilds(heroId),
        favorites = useFavorites(),
        toggle = useToggleFavorite();
    const busy = useIsMutating({ mutationKey: ['private', session?.userId, 'favorite-mutation'] }) > 0;
    const isFavorite = favorites.data?.includes(heroId) ?? false;
    const changeFavorite = () => {
        if (!session) {
            root.navigate('Auth');
            return;
        }
        toggle.mutate({ heroId, remove: isFavorite });
    };
    const counterpicks = () => {
        if (!session) {
            root.navigate('Auth');
            return;
        }
        useDraftStore.getState().reset();
        useDraftStore.getState().select(heroId);
        root.navigate('Main', { screen: 'CounterpicksTab', params: { screen: 'Counterpicks' } });
    };
    return (
        <Screen>
            <Header
                title="Карточка героя"
                compact
                onBack={() => navigation.goBack()}
                action={
                    <IconButton
                        name="heart"
                        label={isFavorite ? 'Удалить из избранного' : 'Добавить в избранное'}
                        active={isFavorite}
                        loading={toggle.isPending || favorites.isLoading}
                        disabled={busy || (!!session && !favorites.data)}
                        onPress={changeFavorite}
                    />
                }
            />
            {query.isPending ? (
                <Loading />
            ) : !query.data ? (
                <ErrorState error={query.error} retry={() => void query.refetch()} />
            ) : (
                <>
                    <RefreshStatus
                        fetching={query.isRefetching}
                        error={query.error}
                        retry={() => void query.refetch()}
                    />
                    <Panel contentStyle={styles.portraitPanel}>
                        <HeroImage source={query.data.image} label={query.data.name} style={styles.portrait} />
                    </Panel>
                    <Text style={styles.name}>{query.data.name}</Text>
                    <Text style={styles.info}>
                        {query.data.attack} · {query.data.attribute} · {query.data.roles}
                    </Text>
                    {toggle.isError && <Notice text={errorMessage(toggle.error)} error />}
                    {favorites.isError && <ErrorState error={favorites.error} retry={() => void favorites.refetch()} />}
                    <Panel onPress={counterpicks} contentStyle={styles.row} style={styles.counter}>
                        <Icon name="swords" />
                        <Text style={styles.flex}>Контрпики для {query.data.name}</Text>
                        <Icon name="chevron" size={16} />
                    </Panel>
                    <Text style={styles.heading}>Сборки</Text>
                    {!session ? (
                        <AuthPrompt message="Сборки и избранное доступны после входа." />
                    ) : builds.isPending ? (
                        <Loading />
                    ) : !builds.data ? (
                        <ErrorState error={builds.error} retry={() => void builds.refetch()} />
                    ) : (
                        <>
                            <RefreshStatus
                                fetching={builds.isRefetching}
                                error={builds.error}
                                retry={() => void builds.refetch()}
                            />
                            {!builds.data.length && <EmptyState title="Сборки пока недоступны" />}
                            {builds.data.map((build, index) => (
                                <Panel
                                    key={build.id}
                                    style={styles.build}
                                    contentStyle={styles.row}
                                    onPress={() => navigation.navigate('Build', { buildId: build.id })}
                                >
                                    <Text style={styles.number}>#{index + 1}</Text>
                                    <View style={styles.flex}>
                                        <Text style={styles.buildName}>
                                            Сборка {index + 1}: {build.name}
                                        </Text>

                                        <Text style={styles.meta}>
                                            <Text
                                                style={[
                                                    styles.meta,
                                                    build.won === true && styles.won,
                                                    build.won === false && styles.lost,
                                                ]}
                                            >
                                                {build.won == null ? 'Результат неизвестен' : build.won ? 'Победа' : 'Поражение'}
                                            </Text>
                                            {' · '}Патч {build.patch ?? 'не указан'}
                                        </Text>
                                    </View>
                                    <Icon name="chevron" size={18} />
                                </Panel>
                            ))}
                        </>
                    )}
                </>
            )}
        </Screen>
    );
};
const styles = StyleSheet.create({
    portraitPanel: { padding: 4 },
    portrait: { width: '100%', aspectRatio: 2.2, borderRadius: 8 },
    name: { fontWeight: '800', fontSize: 29, lineHeight: 36, marginTop: 12 },
    info: { color: colors.textSecondary, fontSize: 11, marginBottom: 16 },
    counter: { marginBottom: 18 },
    row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12 },
    flex: { flex: 1 },
    heading: { fontSize: 20, lineHeight: 28, fontWeight: '700', marginBottom: 10 },
    build: { marginBottom: 9 },
    number: { backgroundColor: '#FFFFFF0B', padding: 8, borderRadius: 5, color: colors.textSecondary },
    buildName: { fontSize: 12, fontWeight: '600' },
    meta: { color: colors.textSecondary, fontSize: 10, lineHeight: 16 },
    won: { color: '#65B881' },
    lost: { color: '#E06464' },
});
