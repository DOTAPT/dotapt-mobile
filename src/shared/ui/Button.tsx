import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { colors } from '@/styles';
import { Panel } from './Panel';
import { Text } from './Text';

export const Button = ({
    title,
    onPress,
    loading = false,
    disabled = false,
    secondary = false,
}: {
    title: string;
    onPress: () => void;
    loading?: boolean;
    disabled?: boolean;
    secondary?: boolean;
}) => (
    <Panel
        onPress={onPress}
        disabled={disabled || loading}
        selected={!secondary}
        accent={!secondary}
        accessibilityLabel={title}
        contentStyle={styles.content}
    >
        <View style={styles.row}>
            {loading && <ActivityIndicator size="small" color={colors.text} />}
            <Text style={styles.label}>{loading ? 'Подождите…' : title}</Text>
        </View>
    </Panel>
);
const styles = StyleSheet.create({
    content: { minHeight: 48, justifyContent: 'center', paddingVertical: 12 },
    row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
    label: { fontSize: 15, fontWeight: '700', textAlign: 'center' },
});
