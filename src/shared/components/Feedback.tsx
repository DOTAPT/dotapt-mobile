import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { errorMessage } from '@/api';
import { colors } from '@/styles';
import { useOnline } from '../hooks/useOnline';
import { Button, Icon, Panel, Text } from '../ui';

export const Loading = ({ label = 'Загрузка…' }: { label?: string }) => {
    const online = useOnline();
    if (!online) return <Notice text="Нет подключения. Загрузка продолжится после восстановления сети." />;
    return (
        <View accessibilityRole="progressbar" style={styles.state}>
            <ActivityIndicator color={colors.primary} size="large" />
            <Text style={styles.muted}>{label}</Text>
        </View>
    );
};
export const ErrorState = ({ error, retry }: { error: unknown; retry?: () => void }) => (
    <View style={styles.state}>
        <Icon name="info" color={colors.error} size={28} />
        <Text accessibilityRole="alert" style={styles.center}>
            {errorMessage(error)}
        </Text>
        {retry && <Button title="Повторить" secondary onPress={retry} />}
    </View>
);
export const EmptyState = ({ title, message }: { title: string; message?: string }) => (
    <View style={styles.state}>
        <Icon name="search" size={28} />
        <Text style={styles.center}>{title}</Text>
        {!!message && <Text style={[styles.muted, styles.center]}>{message}</Text>}
    </View>
);
export const Notice = ({ text, error = false }: { text: string; error?: boolean }) => (
    <Panel accent={false}>
        <Text
            accessibilityLiveRegion="polite"
            style={[styles.center, { color: error ? colors.error : colors.textSecondary }]}
        >
            {text}
        </Text>
    </Panel>
);
export const RefreshStatus = ({ fetching, error, retry }: { fetching: boolean; error?: unknown; retry: () => void }) =>
    fetching ? (
        <View style={styles.refresh}>
            <ActivityIndicator size="small" color={colors.primary} />
            <Text style={styles.muted}>Обновление…</Text>
        </View>
    ) : error ? (
        <View style={styles.refresh}>
            <Text style={[styles.muted, styles.center]}>Не удалось обновить кэшированные данные.</Text>
            <Button title="Повторить" secondary onPress={retry} />
        </View>
    ) : null;
const styles = StyleSheet.create({
    state: { padding: 24, gap: 16, alignItems: 'center' },
    center: { textAlign: 'center' },
    muted: { color: colors.textSecondary, fontSize: 12 },
    refresh: { paddingVertical: 8, gap: 8, alignItems: 'center' },
});
