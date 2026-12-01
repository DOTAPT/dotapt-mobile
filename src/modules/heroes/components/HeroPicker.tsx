import { useMemo, useState } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { Screen } from '@/shared/components/Screen';
import { Header } from '@/shared/components/Header';
import { ErrorState, Loading } from '@/shared/components/Feedback';
import { Input } from '@/shared/ui';
import { useHeroes } from '../hooks/useHeroes';
import { HeroGrid } from './HeroGrid';
export const HeroPicker = ({
    visible,
    selectedIds,
    onSelect,
    onClose,
}: {
    visible: boolean;
    selectedIds: number[];
    onSelect: (id: number) => void;
    onClose: () => void;
}) => {
    const [search, setSearch] = useState('');
    const query = useHeroes();
    const heroes = useMemo(
        () =>
            query.data?.filter(
                (hero) =>
                    !selectedIds.includes(hero.id) && hero.name.toLowerCase().includes(search.trim().toLowerCase()),
            ) ?? [],
        [query.data, selectedIds, search],
    );
    return (
        <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
            <View style={styles.backdrop}>
                <Pressable onPress={onClose} style={StyleSheet.absoluteFill} accessibilityLabel="Закрыть выбор героя" />
                <View style={styles.sheet}>
                    <Screen scroll={false}>
                        <Header title="Выберите героя" onBack={onClose} />
                        <View style={styles.search}>
                            <Input label="Поиск героя" icon="search" value={search} onChangeText={setSearch} />
                        </View>
                        {query.isPending ? (
                            <Loading />
                        ) : !query.data ? (
                            <ErrorState error={query.error} retry={() => void query.refetch()} />
                        ) : (
                            <HeroGrid
                                heroes={heroes}
                                onSelect={(id) => {
                                    onSelect(id);
                                    onClose();
                                    setSearch('');
                                }}
                            />
                        )}
                    </Screen>
                </View>
            </View>
        </Modal>
    );
};
const styles = StyleSheet.create({
    backdrop: { flex: 1, backgroundColor: '#000A', justifyContent: 'flex-end' },
    sheet: { height: '88%', overflow: 'hidden', borderTopLeftRadius: 20, borderTopRightRadius: 20 },
    search: { marginBottom: 16 },
});
