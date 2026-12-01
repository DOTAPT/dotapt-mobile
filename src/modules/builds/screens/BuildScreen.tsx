import { useRoute, type RouteProp } from '@react-navigation/native';
import { Image } from 'expo-image';
import { ScrollView, StyleSheet, View } from 'react-native';
import type { SectionStackParamList } from '@/app/navigation/types';
import { AuthPrompt, useAuthStore } from '@/modules/auth';
import { Screen } from '@/shared/components/Screen';
import { Header } from '@/shared/components/Header';
import { EmptyState, ErrorState, Loading, RefreshStatus } from '@/shared/components/Feedback';
import { Icon, Panel, Text } from '@/shared/ui';
import { useSectionNavigation } from '@/shared/hooks/useAppNavigation';
import { colors } from '@/styles';
import { useBuild } from '../hooks/useBuilds';
export const BuildScreen = () => {
    const {
        params: { buildId },
    } = useRoute<RouteProp<SectionStackParamList, 'Build'>>();
    const navigation = useSectionNavigation();
    const session = useAuthStore((state) => state.session);
    const query = useBuild(buildId);
    const build = query.data;
    return (
        <Screen>
            <Header title={build?.name ?? 'Сборка'} onBack={() => navigation.goBack()} />
            {!session ? (
                <AuthPrompt />
            ) : query.isPending ? (
                <Loading />
            ) : !build ? (
                <ErrorState error={query.error} retry={() => void query.refetch()} />
            ) : (
                <>
                    <RefreshStatus
                        fetching={query.isRefetching}
                        error={query.error}
                        retry={() => void query.refetch()}
                    />
                    <Panel contentStyle={styles.patch}>
                        <Icon name="patch" size={19} />
                        <Text style={styles.muted}>Версия патча:</Text>
                        <Text style={styles.version}>{build.patch ?? 'Нет данных'}</Text>
                    </Panel>
                    <Text style={styles.heading}>ПРЕДМЕТЫ</Text>
                    {!build.items.length ? (
                        <EmptyState title="Предметы не указаны" />
                    ) : (
                        <View style={styles.items}>
                            {build.items.map((item) => (
                                <Image
                                    key={item.id}
                                    source={item.image}
                                    accessibilityLabel={item.name}
                                    cachePolicy="memory-disk"
                                    style={styles.item}
                                />
                            ))}
                        </View>
                    )}
                    <Text style={styles.heading}>ПОРЯДОК ПОКУПКИ</Text>
                    {!build.items.length ? (
                        <Text style={styles.muted}>Нет данных</Text>
                    ) : (
                        <View style={styles.purchase}>
                            {build.items.map((item, index) => (
                                <View key={item.id} style={styles.purchaseItem}>
                                    <Image
                                        source={item.image}
                                        accessibilityLabel={`${index + 1}. ${item.name}`}
                                        cachePolicy="memory-disk"
                                        style={styles.smallItem}
                                    />
                                    {index < build.items.length - 1 && <Icon name="chevron" size={12} />}
                                </View>
                            ))}
                        </View>
                    )}
                    <Text style={styles.heading}>ПРОКАЧКА СПОСОБНОСТЕЙ</Text>
                    {!build.abilities.length ? (
                        <Text style={styles.muted}>Данные прокачки для этого героя пока не указаны.</Text>
                    ) : (
                        <Panel contentStyle={styles.tablePanel}>
                            <ScrollView
                                horizontal
                                showsHorizontalScrollIndicator
                                accessibilityLabel="Таблица прокачки, уровни с 1 по 25"
                            >
                                <View>
                                    <View style={styles.tableRow}>
                                        <Text style={styles.abilityLabel}>Ур.</Text>
                                        {Array.from({ length: 25 }, (_, i) => (
                                            <Text key={i} style={styles.cell}>
                                                {i + 1}
                                            </Text>
                                        ))}
                                    </View>
                                    {build.abilities.map((ability) => (
                                        <View key={ability.key} style={styles.tableRow}>
                                            <View style={styles.abilityLabel}>
                                                <Image
                                                    source={ability.image}
                                                    style={styles.abilityImage}
                                                    accessibilityLabel={ability.name}
                                                />
                                                <Text style={styles.key}>{ability.key}</Text>
                                            </View>
                                            {Array.from({ length: 25 }, (_, i) => (
                                                <View
                                                    key={i}
                                                    accessibilityLabel={
                                                        ability.levels.includes(i + 1)
                                                            ? `${ability.name}, уровень ${i + 1}`
                                                            : undefined
                                                    }
                                                    style={[
                                                        styles.tableCell,
                                                        ability.levels.includes(i + 1) && styles.selected,
                                                    ]}
                                                >
                                                    {ability.levels.includes(i + 1) && (
                                                        <Icon name="check" size={15} color={colors.text} />
                                                    )}
                                                </View>
                                            ))}
                                        </View>
                                    ))}
                                </View>
                            </ScrollView>
                        </Panel>
                    )}
                    <Text style={styles.heading}>ТАЛАНТЫ</Text>
                    {!build.talents.length ? (
                        <Text style={styles.muted}>Таланты не указаны.</Text>
                    ) : (
                        <Panel contentStyle={styles.talents}>
                            {build.talents.map((talent) => (
                                <View key={talent.level} style={styles.talentRow}>
                                    <Text style={[styles.talentText, talent.selected === 'left' && styles.activeText]}>
                                        {talent.left}
                                    </Text>
                                    <Text style={styles.level}>{talent.level}</Text>
                                    <Text style={[styles.talentText, talent.selected === 'right' && styles.activeText]}>
                                        {talent.right}
                                    </Text>
                                </View>
                            ))}
                        </Panel>
                    )}
                    <Text style={styles.disclaimer}>Демонстрационная сборка · Состав уточняется с бэкендом</Text>
                </>
            )}
        </Screen>
    );
};
const styles = StyleSheet.create({
    patch: { flexDirection: 'row', alignItems: 'center', gap: 10 },
    muted: { color: colors.textSecondary, fontSize: 12 },
    version: { marginLeft: 'auto', fontSize: 13, fontWeight: '700' },
    heading: { fontWeight: '700', fontSize: 12, marginTop: 19, marginBottom: 10 },
    items: { flexDirection: 'row', gap: 7 },
    item: { flex: 1, aspectRatio: 1.1, borderWidth: 1, borderColor: colors.border, borderRadius: 6 },
    purchase: { flexDirection: 'row', justifyContent: 'space-between', gap: 3 },
    purchaseItem: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 4 },
    smallItem: { flex: 1, aspectRatio: 1, borderWidth: 1, borderColor: colors.border, borderRadius: 5 },
    tablePanel: { padding: 8 },
    tableRow: { flexDirection: 'row', alignItems: 'center' },
    abilityLabel: {
        width: 46,
        flexDirection: 'row',
        alignItems: 'center',
        fontSize: 10,
        color: colors.textSecondary,
        gap: 6,
    },
    cell: { width: 25, height: 24, textAlign: 'center', fontSize: 9 },
    tableCell: {
        width: 25,
        height: 24,
        borderWidth: 0.5,
        borderColor: '#FFFFFF0C',
        alignItems: 'center',
        justifyContent: 'center',
    },
    selected: { backgroundColor: '#8D333C' },
    abilityImage: { width: 20, height: 20, borderRadius: 3 },
    key: { fontSize: 10 },
    talents: { padding: 4 },
    talentRow: {
        flexDirection: 'row',
        alignItems: 'center',
        borderBottomWidth: 0.5,
        borderColor: colors.border,
        paddingVertical: 9,
        gap: 10,
    },
    talentText: { flex: 1, fontSize: 10, lineHeight: 15, color: colors.textSecondary, paddingHorizontal: 5 },
    activeText: { color: colors.text },
    level: {
        fontSize: 12,
        textAlign: 'center',
        borderWidth: 1,
        borderColor: '#A53340',
        borderRadius: 7,
        minWidth: 30,
        padding: 3,
    },
    disclaimer: { fontSize: 10, color: colors.textSecondary, textAlign: 'center', marginTop: 16 },
});
