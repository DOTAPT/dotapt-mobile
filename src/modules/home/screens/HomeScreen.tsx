import { env } from '@/api';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Pressable, StyleSheet, View } from 'react-native';
import { PatchesSheet } from '@/modules/patches';
import { Screen } from '@/shared/components/Screen';
import { Brand, Divider } from '@/shared/components/Header';
import { ErrorState, Loading, RefreshStatus } from '@/shared/components/Feedback';
import { Icon, Panel, Text } from '@/shared/ui';
import { colors } from '@/styles';
import { getHomeSummary } from '../api/home.api';
export const HomeScreen = () => {
    const [patches, setPatches] = useState(false);
    const query = useQuery({ queryKey: ['public', 'home'], queryFn: getHomeSummary, staleTime: 60 * 60 * 1000 });
    return (
        <Screen>
            <Brand />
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
                    <View style={styles.cards}>
                        <Panel contentStyle={styles.counter}>
                            <View style={styles.title}>
                                <Icon name="calendar" color={colors.primary} size={22} />
                                <Text style={styles.label}>Дней после патча</Text>
                            </View>
                            <Text style={styles.number}>{query.data.daysSincePatch ?? '—'}</Text>
                            <Text style={styles.caption}>
                                {query.data.patch ? `Версия ${query.data.patch}` : 'Нет данных о патче'}
                            </Text>
                            <Divider />
                        </Panel>
                        <Panel contentStyle={styles.counter}>
                            <View style={styles.title}>
                                <Icon name="trophy" color={colors.primary} size={22} />
                                <Text style={styles.label}>Дней до The International</Text>
                            </View>
                            <Text style={styles.number}>{query.data.daysUntilTournament ?? '—'}</Text>
                            <Text style={styles.caption}>{query.data.tournament ?? 'Дата турнира не указана'}</Text>
                            <Divider />
                        </Panel>
                    </View>
                    {env.useMockApi && <Text style={styles.demo}>Демонстрационные данные</Text>}
                    <Pressable onPress={() => setPatches(true)} accessibilityRole="button" style={styles.link}>
                        <Text style={styles.linkText}>Сведения о патчах</Text>
                    </Pressable>
                </>
            )}
            <PatchesSheet visible={patches} onClose={() => setPatches(false)} />
        </Screen>
    );
};
const styles = StyleSheet.create({
    cards: { gap: 18 },
    counter: { alignItems: 'center', paddingVertical: 20 },
    title: { flexDirection: 'row', alignItems: 'center', gap: 10 },
    label: { fontSize: 14, fontWeight: '500' },
    number: { fontSize: 68, lineHeight: 82, fontWeight: '800', marginTop: 8 },
    caption: { fontSize: 12, color: colors.textSecondary, marginBottom: 5 },
    demo: { textAlign: 'center', color: colors.textSecondary, fontSize: 10, marginTop: 14 },
    link: { minHeight: 44, justifyContent: 'center', alignItems: 'center' },
    linkText: { fontSize: 12, color: colors.textSecondary, textDecorationLine: 'underline' },
});
