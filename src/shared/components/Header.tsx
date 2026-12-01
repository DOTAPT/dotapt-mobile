import { StyleSheet, View } from 'react-native';
import type { ReactNode } from 'react';
import Svg, { Path } from 'react-native-svg';
import { colors } from '@/styles';
import { IconButton, Text } from '../ui';

export const Divider = () => (
    <View style={styles.divider}>
        <View style={styles.line} />
        <Svg width={14} height={22} viewBox="0 0 14 22">
            <Path d="m7 2 5 9-5 9-5-9Z m0 5 2 4-2 4" fill="none" stroke={colors.primary} />
        </Svg>
        <View style={styles.line} />
    </View>
);

export const Header = ({
    title,
    onBack,
    action,
    compact,
}: {
    title: string;
    onBack?: () => void;
    action?: ReactNode;
    compact?: boolean;
}) => (
    <View style={styles.header}>
        <View style={styles.row}>
            <View style={styles.side}>{onBack && <IconButton name="back" label="Назад" onPress={onBack} />}</View>
            <Text accessibilityRole="header" style={[styles.title, compact && styles.compact]}>
                {title}
            </Text>
            <View style={styles.side}>{action}</View>
        </View>
        <Divider />
    </View>
);

export const Brand = () => (
    <View style={styles.brand}>
        <Text style={styles.logo}>DOTAPT</Text>
        <Text style={styles.subtitle}>Твой помощник в Dota 2</Text>
        <Divider />
    </View>
);
const styles = StyleSheet.create({
    header: { paddingTop: 16, marginBottom: 18 },
    row: { flexDirection: 'row', alignItems: 'center', minHeight: 44 },
    side: { width: 44, alignItems: 'center' },
    title: { flex: 1, fontSize: 23, lineHeight: 30, fontWeight: '700', textAlign: 'center' },
    compact: { fontSize: 13, lineHeight: 18, letterSpacing: 0.8, textTransform: 'uppercase' },
    divider: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, marginTop: 3 },
    line: { height: 1, backgroundColor: '#822631', width: 65 },
    brand: { alignItems: 'center', paddingTop: 30, marginBottom: 24 },
    logo: { fontSize: 36, lineHeight: 44, fontWeight: '800', letterSpacing: 2 },
    subtitle: { color: colors.textSecondary, fontSize: 13, marginBottom: 8 },
});
