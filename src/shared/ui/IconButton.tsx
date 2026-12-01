import { ActivityIndicator, Pressable, StyleSheet } from 'react-native';
import { colors } from '@/styles';
import { Icon, type IconName } from './Icon';

export const IconButton = ({
    name,
    label,
    onPress,
    active,
    loading,
    disabled,
    plain = false,
}: {
    name: IconName;
    label: string;
    onPress: () => void;
    active?: boolean;
    loading?: boolean;
    disabled?: boolean;
    plain?: boolean;
}) => (
    <Pressable
        onPress={onPress}
        disabled={disabled || loading}
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityState={{ disabled: disabled || loading, selected: active }}
        hitSlop={4}
        style={({ pressed }) => [styles.button, plain && styles.plain, { opacity: pressed || disabled ? 0.5 : 1 }]}
    >
        {loading ? (
            <ActivityIndicator size="small" color={colors.primary} />
        ) : (
            <Icon name={name} color={active ? colors.primary : colors.text} filled={name === 'heart' && active} />
        )}
    </Pressable>
);
const styles = StyleSheet.create({
    plain: { borderWidth: 0, backgroundColor: 'transparent' },
    button: {
        minWidth: 44,
        minHeight: 44,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: 9,
        backgroundColor: '#171C23A0',
    },
});
