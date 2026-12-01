import { useCallback, useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Screen } from '@/shared/components/Screen';
import { Header } from '@/shared/components/Header';
import { ErrorState, Loading, RefreshStatus } from '@/shared/components/Feedback';
import { Input } from '@/shared/ui';
import { useSectionNavigation } from '@/shared/hooks/useAppNavigation';
import { useDebouncedValue } from '@/shared/hooks/useDebouncedValue';
import { useHeroes } from '../hooks/useHeroes';
import { HeroGrid } from '../components/HeroGrid';
export const HeroesScreen = () => {
    const navigation = useSectionNavigation();
    const query = useHeroes();
    const [search, setSearch] = useState('');
    const debounced = useDebouncedValue(search.trim().toLowerCase());
    const heroes = useMemo(
        () => query.data?.filter((hero) => hero.name.toLowerCase().includes(debounced)) ?? [],
        [query.data, debounced],
    );
    const open = useCallback((heroId: number) => navigation.navigate('Hero', { heroId }), [navigation]);
    return (
        <Screen scroll={false}>
            <Header title="Герои" />
            <View style={styles.search}>
                <Input
                    icon="search"
                    label="Поиск героя"
                    value={search}
                    onChangeText={setSearch}
                    clearButtonMode="while-editing"
                />
            </View>
            {query.isPending ? (
                <Loading />
            ) : !query.data ? (
                <ErrorState error={query.error} retry={() => void query.refetch()} />
            ) : (
                <>
                    <RefreshStatus
                        fetching={query.isFetching && !query.isLoading}
                        error={query.error}
                        retry={() => void query.refetch()}
                    />
                    <HeroGrid
                        heroes={heroes}
                        onSelect={open}
                        refreshing={query.isRefetching}
                        onRefresh={() => void query.refetch()}
                    />
                </>
            )}
        </Screen>
    );
};
const styles = StyleSheet.create({ search: { marginBottom: 14 } });
