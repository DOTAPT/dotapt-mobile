import { useState } from 'react';
import { Pressable, StyleSheet, TextInput, View, type TextInputProps } from 'react-native';
import { colors, fonts } from '@/styles';
import { Icon, type IconName } from './Icon';
import { Panel } from './Panel';
import { Text } from './Text';

export const Input = ({
    icon,
    error,
    password,
    label,
    ...props
}: TextInputProps & {
    icon?: IconName;
    error?: string;
    password?: boolean;
    label: string;
}) => {
    const [visible, setVisible] = useState(false);
    const [focused, setFocused] = useState(false);
    return (
        <View style={styles.wrapper}>
            <Panel accent={focused || !!error} contentStyle={styles.row}>
                {icon && <Icon name={icon} size={20} />}
                <TextInput
                    {...props}
                    accessibilityLabel={label}
                    placeholder={props.placeholder ?? label}
                    placeholderTextColor={colors.textSecondary}
                    selectionColor={colors.primary}
                    secureTextEntry={password && !visible}
                    onFocus={() => setFocused(true)}
                    onBlur={() => setFocused(false)}
                    style={styles.input}
                    autoCapitalize={props.autoCapitalize ?? 'none'}
                    autoCorrect={false}
                />
                {password && (
                    <Pressable
                        accessibilityRole="button"
                        accessibilityLabel={visible ? 'Скрыть пароль' : 'Показать пароль'}
                        onPress={() => setVisible((value) => !value)}
                        style={styles.toggle}
                    >
                        <Icon name="eye" />
                    </Pressable>
                )}
            </Panel>
            {!!error && (
                <Text accessibilityLiveRegion="polite" style={styles.error}>
                    {error}
                </Text>
            )}
        </View>
    );
};
const styles = StyleSheet.create({
    wrapper: { gap: 5 },
    row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 3, minHeight: 48 },
    input: {
        flex: 1,
        minWidth: 0,
        minHeight: 44,
        paddingVertical: 10,
        color: colors.text,
        fontSize: 14,
        fontFamily: fonts.inter,
    },
    toggle: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
    error: { color: colors.error, fontSize: 12, paddingHorizontal: 4 },
});
