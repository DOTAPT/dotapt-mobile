import { useIsMutating } from '@tanstack/react-query';
import { FlatList, Pressable, StyleSheet, View } from 'react-native';
import { AuthPrompt, useAuthStore } from '@/modules/auth';
import { HeroImage, useHeroes } from '@/modules/heroes';
import { errorMessage } from '@/api';
import { Screen } from '@/shared/components/Screen';
import { Header } from '@/shared/components/Header';
import { EmptyState, ErrorState, Loading, Notice } from '@/shared/components/Feedback';
import { IconButton, Panel, Text } from '@/shared/ui';
import { useSectionNavigation } from '@/shared/hooks/useAppNavigation';
import { colors } from '@/styles';
import { useFavorites, useToggleFavorite } from '../hooks/useFavorites';
export const FavoritesScreen = () => {
    const navigation = useSectionNavigation();
    const session = useAuthStore((state) => state.session);
    const query = useFavorites(),
        toggle = useToggleFavorite(),
        heroes = useHeroes();
    const busy = useIsMutating({ mutationKey: ['private', session?.userId, 'favorite-mutation'] }) > 0;
    return (
        <Screen scroll={false}>
            <Header title="Избранное" onBack={() => navigation.goBack()} />
            {!session ? (
                <AuthPrompt />
            ) : query.isPending ? (
                <Loading />
            ) : !query.data ? (
                <ErrorState error={query.error} retry={() => void query.refetch()} />
            ) : (
                <>
                    {toggle.isError && <Notice text={errorMessage(toggle.error)} error />}
                    {query.isError && <ErrorState error={query.error} retry={() => void query.refetch()} />}
                    <FlatList
                        data={query.data}
                        keyExtractor={String}
                        refreshing={query.isRefetching}
                        onRefresh={() => void query.refetch()}
                        contentContainerStyle={styles.list}
                        ListEmptyComponent={
                            <EmptyState
                                title="Пока нет избранных героев"
                                message="Нажмите на сердце в карточке героя, чтобы сохранить его."
                            />
                        }
                        ListFooterComponent={
                            query.data.length ? (
                                <Text style={styles.hint}>Нажмите на сердечко, чтобы удалить героя из избранного</Text>
                            ) : undefined
                        }
                        renderItem={({ item: heroId }) => {
                            const hero = heroes.data?.find((entry) => entry.id === heroId);
                            return (
                                <Panel style={styles.card} contentStyle={styles.row}>
                                    <Pressable
                                        style={styles.heroLink}
                                        onPress={() => navigation.navigate('Hero', { heroId })}
                                        accessibilityRole="button"
                                        accessibilityLabel={`Открыть ${hero?.name ?? `героя #${heroId}`}`}
                                    >
                                        <HeroImage
                                            source={hero?.image}
                                            label={hero?.name ?? `Герой #${heroId}`}
                                            style={styles.avatar}
                                        />
                                        <View style={styles.flex}>
                                            <Text style={styles.name}>{hero?.name ?? `Герой #${heroId}`}</Text>
                                            <Text style={styles.roles}>
                                                {hero?.roles ?? 'Подробности временно недоступны'}
                                            </Text>
                                        </View>
                                    </Pressable>
                                    <IconButton
                                        name="heart"
                                        plain
                                        active
                                        label={`Удалить ${hero?.name ?? 'героя'} из избранного`}
                                        loading={toggle.isPending && toggle.variables?.heroId === heroId}
                                        disabled={busy}
                                        onPress={() => toggle.mutate({ heroId, remove: true })}
                                    />
                                </Panel>
                            );
                        }}
                    />
                </>
            )}
        </Screen>
    );
};
const styles = StyleSheet.create({
    list: { paddingBottom: 20 },
    card: { marginBottom: 11 },
    row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12 },
    avatar: { width: 58, height: 52, borderRadius: 7 },
    flex: { flex: 1 },
    heroLink: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 52 },
    name: { fontWeight: '700', fontSize: 15 },
    roles: { color: colors.textSecondary, fontSize: 11, marginTop: 3 },
    hint: { textAlign: 'center', color: colors.textSecondary, fontSize: 11, paddingHorizontal: 24, marginTop: 10 },
});
