import { useCallback, useState, type PropsWithChildren } from 'react';
import { Pressable, StyleSheet, View, type LayoutChangeEvent, type StyleProp, type ViewStyle } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { colors } from '@/styles';

type Props = PropsWithChildren<{
    style?: StyleProp<ViewStyle>;
    contentStyle?: StyleProp<ViewStyle>;
    onPress?: () => void;
    accessibilityLabel?: string;
    disabled?: boolean;
    accent?: boolean;
    selected?: boolean;
}>;

export const Panel = ({
    children,
    style,
    contentStyle,
    onPress,
    accessibilityLabel,
    disabled,
    accent = true,
    selected = false,
}: Props) => {
    const [size, setSize] = useState({ width: 0, height: 0 });
    const { width: w, height: h } = size;
    const onLayout = useCallback(
        ({ nativeEvent: { layout } }: LayoutChangeEvent) =>
            setSize((prev) =>
                prev.width === layout.width && prev.height === layout.height
                    ? prev
                    : { width: layout.width, height: layout.height },
            ),
        [],
    );
    const content = (
        <>
            {w > 0 && (
                <Svg pointerEvents="none" width={w} height={h} style={StyleSheet.absoluteFill}>
                    <Path
                        d={`M10 1H${w - 10}L${w - 1} 10V${h - 10}L${w - 10} ${h - 1}H10L1 ${h - 10}V10Z`}
                        fill={selected ? '#29171D' : 'rgba(24,29,36,0.87)'}
                        stroke={selected ? colors.primary : colors.border}
                    />
                    {accent && (
                        <Path
                            d={`M1 24V10L10 1H40 M${w - 40} ${h - 1}H${w - 10}L${w - 1} ${h - 10}V${h - 24}`}
                            fill="none"
                            stroke={colors.primary}
                            strokeWidth={1.3}
                        />
                    )}
                </Svg>
            )}
            <View style={[styles.content, contentStyle]}>{children}</View>
        </>
    );
    if (!onPress)
        return (
            <View style={[styles.panel, style]} onLayout={onLayout} accessibilityLabel={accessibilityLabel}>
                {content}
            </View>
        );
    return (
        <Pressable
            disabled={disabled}
            onPress={onPress}
            accessibilityRole="button"
            accessibilityLabel={accessibilityLabel}
            accessibilityState={{ disabled, selected }}
            onLayout={onLayout}
            style={({ pressed }) => [styles.panel, style, { opacity: disabled ? 0.45 : pressed ? 0.72 : 1 }]}
        >
            {content}
        </Pressable>
    );
};
const styles = StyleSheet.create({ panel: { position: 'relative', minWidth: 0 }, content: { padding: 14 } });
