import { memo } from 'react';
import { FlatList, StyleSheet, useWindowDimensions } from 'react-native';
import { Panel, Text } from '@/shared/ui';
import { EmptyState } from '@/shared/components/Feedback';
import type { Hero } from '../types/hero';
import { HeroImage } from './HeroImage';
const HeroTile = memo(function HeroTile({ hero, onSelect }: { hero: Hero; onSelect: (id: number) => void }) {
    return (
        <Panel
            onPress={() => onSelect(hero.id)}
            accessibilityLabel={hero.name}
            accent
            contentStyle={styles.tile}
            style={styles.card}
        >
            <HeroImage source={hero.image} label={hero.name} style={styles.image} />
            <Text style={styles.name} numberOfLines={1}>
                {hero.name}
            </Text>
        </Panel>
    );
});
export const HeroGrid = ({
    heroes,
    onSelect,
    refreshing,
    onRefresh,
}: {
    heroes: Hero[];
    onSelect: (id: number) => void;
    refreshing?: boolean;
    onRefresh?: () => void;
}) => {
    const { width } = useWindowDimensions();
    return (
        <FlatList
            showsVerticalScrollIndicator={false}
            data={heroes}
            keyExtractor={(item) => String(item.id)}
            numColumns={3}
            style={styles.list}
            columnWrapperStyle={styles.row}
            contentContainerStyle={styles.content}
            initialNumToRender={15}
            windowSize={5}
            maxToRenderPerBatch={12}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="on-drag"
            refreshing={refreshing}
            onRefresh={onRefresh}
            extraData={Math.round(width)}
            ListEmptyComponent={<EmptyState title="Герои не найдены" message="Попробуйте изменить поисковый запрос." />}
            renderItem={({ item }) => <HeroTile hero={item} onSelect={onSelect} />}
        />
    );
};
const styles = StyleSheet.create({
    list: { flex: 1 },
    content: { paddingBottom: 16 },
    row: { gap: 8 },
    card: { flex: 1, maxWidth: '33.333%', marginBottom: 8 },
    tile: { padding: 3, paddingBottom: 7 },
    image: { width: '100%', aspectRatio: 1.14, borderRadius: 7 },
    name: { fontSize: 11, fontWeight: '600', textAlign: 'center', marginTop: 4 },
});
