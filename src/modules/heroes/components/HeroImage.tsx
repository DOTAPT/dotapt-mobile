import { useState } from 'react';
import { StyleSheet, View, type StyleProp, type ImageStyle } from 'react-native';
import { Image } from 'expo-image';
import { Icon } from '@/shared/ui';
export const HeroImage = ({
    source,
    style,
    label,
}: {
    source?: number | string;
    style?: StyleProp<ImageStyle>;
    label: string;
}) => {
    const [failedSource, setFailedSource] = useState<number | string>();
    return !source || source === failedSource ? (
        <View accessibilityLabel={`${label}: изображение недоступно`} style={[styles.fallback, style]}>
            <Icon name="shield" />
        </View>
    ) : (
        <Image
            source={source}
            style={style}
            accessibilityLabel={label}
            contentFit="cover"
            cachePolicy="memory-disk"
            transition={120}
            onError={() => setFailedSource(source)}
        />
    );
};
const styles = StyleSheet.create({
    fallback: { backgroundColor: '#1C222B', alignItems: 'center', justifyContent: 'center' },
});
