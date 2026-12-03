import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Linking, Modal, StyleSheet, View } from 'react-native';
import { errorMessage } from '@/api';
import { Screen } from '@/shared/components/Screen';
import { Header } from '@/shared/components/Header';
import { EmptyState, ErrorState, Loading, Notice } from '@/shared/components/Feedback';
import { Icon, Panel, Text } from '@/shared/ui';
import { colors } from '@/styles';
import { getPatch, getPatches } from '../api/patches.api';
export const PatchesSheet = ({ visible, onClose }: { visible: boolean; onClose: () => void }) => {
    const query = useQuery({
        queryKey: ['public', 'patches'],
        queryFn: getPatches,
        enabled: visible,
        staleTime: 60 * 60 * 1000,
    });
    const [feedback, setFeedback] = useState(''),
        [opening, setOpening] = useState<string | null>(null);
    const open = async (id: string) => {
        setOpening(id);
        setFeedback('');
        try {
            const patch = await getPatch(id);
            if (!patch.detailsUrl || !/^https?:\/\//i.test(patch.detailsUrl)) {
                setFeedback('Ссылка на описание недоступна.');
                return;
            }
            await Linking.openURL(patch.detailsUrl);
        } catch (error) {
            setFeedback(errorMessage(error));
        } finally {
            setOpening(null);
        }
    };
    return (
        <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
            <Screen auth>
                <Header title="Сведения о патчах" onBack={onClose} />
                <Notice text="Демонстрационные версии. Актуальные сведения будут поступать с бэкенда." />
                {!!feedback && <Notice text={feedback} error />}
                {query.isPending ? (
                    <Loading />
                ) : !query.data ? (
                    <ErrorState error={query.error} retry={() => void query.refetch()} />
                ) : !query.data.length ? (
                    <EmptyState title="Нет данных о патчах" />
                ) : (
                    <View style={styles.list}>
                        {query.data.map((patch) => (
                            <Panel
                                key={patch.id}
                                disabled={opening !== null}
                                onPress={() => void open(patch.id)}
                                contentStyle={styles.row}
                            >
                                <Icon name="patch" />
                                <View style={styles.flex}>
                                    <Text>{patch.version}</Text>
                                    <Text style={styles.date}>{patch.releaseDate}</Text>
                                </View>
                                <Text style={styles.date}>{opening === patch.id ? 'Открываем…' : 'Подробнее'}</Text>
                                <Icon name="chevron" size={16} />
                            </Panel>
                        ))}
                    </View>
                )}
            </Screen>
        </Modal>
    );
};
const styles = StyleSheet.create({
    list: { marginTop: 20, gap: 12 },
    row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
    flex: { flex: 1 },
    date: { fontSize: 11, color: colors.textSecondary },
});
