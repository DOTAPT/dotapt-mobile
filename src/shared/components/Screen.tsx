import type { PropsWithChildren } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import { SafeAreaView } from 'react-native-safe-area-context';

export const Screen = ({
    children,
    scroll = true,
    auth = false,
}: PropsWithChildren<{ scroll?: boolean; auth?: boolean }>) => (
    <View style={styles.root}>
        <Image
            source={require('@/assets/images/background.png')}
            contentFit="cover"
            cachePolicy="memory-disk"
            style={StyleSheet.absoluteFill}
            accessible={false}
        />
        <SafeAreaView edges={auth ? ['top', 'left', 'right', 'bottom'] : ['top', 'left', 'right']} style={styles.root}>
            <KeyboardAvoidingView style={styles.root} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
                {scroll ? (
                    <ScrollView
                        contentContainerStyle={[styles.content, styles.webContent]}
                        keyboardShouldPersistTaps="handled"
                        keyboardDismissMode="on-drag"
                        showsVerticalScrollIndicator={false}
                    >
                        {children}
                    </ScrollView>
                ) : (
                    <View style={[styles.content, styles.webContent, styles.root]}>{children}</View>
                )}
            </KeyboardAvoidingView>
        </SafeAreaView>
    </View>
);
const styles = StyleSheet.create({
    root: { flex: 1 },
    content: { flexGrow: 1, paddingHorizontal: 18, paddingBottom: 24 },
    webContent: Platform.select({ web: { width: '100%', maxWidth: 640, alignSelf: 'center' }, default: {} }),
});
