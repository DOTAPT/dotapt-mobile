
import { env } from '@/api';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useQueryClient } from '@tanstack/react-query';
import { AuthPrompt, useAuthStore } from '@/modules/auth';
import { HeroImage, HeroPicker, useHeroes } from '@/modules/heroes';
import { Screen } from '@/shared/components/Screen';
import { Divider, Header } from '@/shared/components/Header';
import { EmptyState, ErrorState, Loading, Notice } from '@/shared/components/Feedback';
import { Button, Icon, Panel, Text } from '@/shared/ui';
import { useSectionNavigation } from '@/shared/hooks/useAppNavigation';
import { colors } from '@/styles';
import { getRecommendations } from '../api/counterpicks.api';
import { useDraftStore } from '../store/draft.store';
import type { Recommendations } from '../types/counterpick';

export const CounterpicksScreen = () => {
    const [picker, setPicker] = useState(false);
    const navigation = useSectionNavigation();
    const session = useAuthStore((state) => state.session);
    const heroes = useHeroes();
    const draft = useDraftStore();
    const client = useQueryClient();

    const result = draft.resultIds
        ? client.getQueryData<Recommendations>([
              'private',
              session?.userId,
              'recommendations',
              ...[...draft.resultIds].sort((a, b) => a - b),
          ])
        : null;

    const sortedHeroes = [...(result?.heroes ?? [])].sort(
        (a, b) => (b.winRate ?? -1) - (a.winRate ?? -1) || (b.pickRate ?? -1) - (a.pickRate ?? -1),
    );

    const recommend = async () => {
        if (!session || draft.loading || !draft.selectedIds.length) return;

        const requestId = draft.begin();
        const ids = [...draft.selectedIds];

        try {
            await client.fetchQuery({
                queryKey: ['private', session.userId, 'recommendations', ...[...ids].sort((a, b) => a - b)],
                queryFn: () => getRecommendations(ids),
                staleTime: 15 * 60 * 1000,
            });

            draft.resolve(requestId);
        } catch (error) {
            draft.reject(requestId, error);
        }
    };

    return (
        <Screen>
            <Header title="Подбор контрпиков" />
            {!session ? (
                <AuthPrompt message="Войдите, чтобы подбирать героев против состава противника." />
            ) : heroes.isPending ? (
                <Loading />
            ) : !heroes.data ? (
                <ErrorState error={heroes.error} retry={() => void heroes.refetch()} />
            ) : (
                <>
                    <View style={styles.labels}>
                        <Text style={styles.heading}>Герои противника</Text>
                        <Text style={styles.hint}>Выберите до 5 героев</Text>
                    </View>
                    <View style={styles.slots}>
                        {Array.from({ length: 5 }, (_, index) => {
                            const id = draft.selectedIds[index],
                                hero = heroes.data.find((entry) => entry.id === id);

                            return (
                                <Panel
                                    key={index}
                                    accent={!!hero}
                                    style={styles.slot}
                                    contentStyle={styles.slotContent}
                                    onPress={() => (hero ? draft.remove(hero.id) : setPicker(true))}
                                    accessibilityLabel={
                                        hero ? `Удалить ${hero.name} из состава` : 'Добавить героя противника'
                                    }
                                >
                                    {hero ? (
                                        <>
                                            <HeroImage source={hero.image} label={hero.name} style={styles.slotImage} />
                                            <View style={styles.remove}>
                                                <Icon name="close" size={12} color={colors.text} />
                                            </View>
                                            <Text style={styles.slotName} numberOfLines={1}>
                                                {hero.name}
                                            </Text>
                                        </>
                                    ) : (
                                        <View style={styles.plus}>
                                            <Icon name="plus" size={22} />
                                        </View>
                                    )}
                                </Panel>
                            );
                        })}
                    </View>
                    <View style={styles.buttons}>
                        <View style={styles.flex}>
                            <Button
                                title="Подобрать"
                                disabled={!draft.selectedIds.length}
                                loading={draft.loading}
                                onPress={() => void recommend()}
                            />
                        </View>
                        <View style={styles.flex}>
                            <Button
                                title="Сбросить"
                                secondary
                                disabled={!draft.selectedIds.length && !result}
                                onPress={draft.reset}
                            />
                        </View>
                    </View>

                    <Divider />

                    <Text style={styles.resultsHeading}>Рекомендуемые герои</Text>

                    {draft.loading ? (
                        <Loading label="Подбираем героев…" />
                    ) : draft.error ? (
                        <ErrorState error={draft.error} retry={() => void recommend()} />
                    ) : !result ? (
                        <EmptyState
                            title="Выберите состав противника"
                            message="Добавьте хотя бы одного героя и нажмите «Подобрать»."
                        />
                    ) : (
                        <>
                            {!result.heroes.length && (
                                <EmptyState
                                    title="Недостаточно данных для рекомендаций"
                                    message="Попробуйте другой состав."
                                />
                            )}

                            {sortedHeroes.map((result) => {
                                const hero = heroes.data.find((entry) => entry.id === result.heroId);

                                return (
                                    <Panel
                                        key={result.heroId}
                                        style={styles.result}
                                        contentStyle={styles.resultContent}
                                        onPress={() => navigation.navigate('Hero', { heroId: result.heroId })}
                                    >
                                        <HeroImage
                                            source={hero?.image}
                                            label={hero?.name ?? 'Герой'}
                                            style={styles.avatar}
                                        />
                                        <View style={styles.flex}>
                                            <Text style={styles.heroName}>
                                                {hero?.name ?? `Герой #${result.heroId}`}
                                            </Text>
                                            <Text style={styles.stat}>
                                                Победы:{' '}
                                                {result.winRate == null
                                                    ? 'нет данных'
                                                    : `${result.winRate.toFixed(1)}%`}{' '}
                                                · Частота выбора:{' '}
                                                {result.pickRate == null
                                                    ? 'нет данных'
                                                    : `${result.pickRate.toFixed(1)}%`}
                                            </Text>
                                        </View>
                                        <Icon name="chevron" size={17} />
                                    </Panel>
                                );
                            })}

                            <Text style={styles.metadata}>
                                {env.useMockApi ? 'Демо-статистика' : 'Статистика OpenDota'} · Патч{' '}
                                {result.patch ?? 'не указан'} · Получено:{' '}
                                {new Date(result.fetchedAt).toLocaleTimeString('ru-RU', {
                                    hour: '2-digit',
                                    minute: '2-digit',
                                })}
                            </Text>
                        </>
                    )}

                    {!!heroes.error && (
                        <Notice text="Не удалось обновить каталог. Используется сохранённая версия." error />
                    )}

                    <HeroPicker
                        visible={picker}
                        selectedIds={draft.selectedIds}
                        onSelect={draft.select}
                        onClose={() => setPicker(false)}
                    />
                </>
            )}
        </Screen>
    );
};

const styles = StyleSheet.create({
    labels: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14, gap: 8 },
    heading: { fontWeight: '700', fontSize: 14 },
    hint: { fontSize: 9, color: colors.textSecondary },
    slots: { flexDirection: 'row', gap: 7 },
    slot: { flex: 1 },
    slotContent: { padding: 3 },
    slotImage: { width: '100%', aspectRatio: 0.9, borderRadius: 5 },
    slotName: { fontSize: 9, lineHeight: 16, textAlign: 'center' },
    plus: { minHeight: 78, alignItems: 'center', justifyContent: 'center' },
    remove: {
        position: 'absolute',
        right: 0,
        top: -3,
        padding: 3,
        borderWidth: 1,
        borderColor: colors.textSecondary,
        borderRadius: 12,
        backgroundColor: colors.background,
    },
    buttons: { flexDirection: 'row', gap: 12, marginVertical: 18 },
    flex: { flex: 1 },
    resultsHeading: { fontSize: 17, fontWeight: '700', marginVertical: 14 },
    result: { marginBottom: 9 },
    resultContent: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 9, paddingHorizontal: 10 },
    avatar: { width: 52, height: 45, borderRadius: 7 },
    heroName: { fontSize: 15, fontWeight: '700' },
    stat: { fontSize: 9, color: colors.textSecondary, lineHeight: 15 },
    metadata: { fontSize: 10, textAlign: 'center', color: colors.textSecondary, marginTop: 6 },
});
