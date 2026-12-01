import { Text as NativeText, type TextProps, StyleSheet } from 'react-native';
import { colors, fonts } from '@/styles';

export const Text = ({ style, ...props }: TextProps) => <NativeText {...props} style={[styles.text, style]} />;
const styles = StyleSheet.create({
    text: { fontFamily: fonts.inter, color: colors.text, fontSize: 14, lineHeight: 20 },
});
