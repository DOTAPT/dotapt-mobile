import { StyleSheet, View } from 'react-native';
import { useRootNavigation } from '@/shared/hooks/useAppNavigation';
import { Button, Icon, Text } from '@/shared/ui';
import { colors } from '@/styles';
import { ErrorState } from '@/shared/components/Feedback';
import { useAuthStore } from '../store/auth.store';
export const AuthPrompt = ({ message = 'Войдите, чтобы пользоваться этой возможностью.' }: { message?: string }) => {
    const navigation = useRootNavigation();
    const { status, bootstrapError, restore } = useAuthStore();
    return (
        <View style={styles.root}>
            <Icon name="lock" size={32} color={colors.primary} />
            <Text style={styles.title}>Войдите в DOTAPT</Text>
            <Text style={styles.message}>{message}</Text>
            {status === 'error' && <ErrorState error={bootstrapError} retry={() => void restore()} />}
            <View style={styles.button}>
                <Button title="Войти или зарегистрироваться" onPress={() => navigation.navigate('Auth')} />
            </View>
        </View>
    );
};
const styles = StyleSheet.create({
    root: { paddingVertical: 36, alignItems: 'center', gap: 16 },
    title: { fontWeight: '700', fontSize: 20, lineHeight: 28 },
    message: { textAlign: 'center', color: colors.textSecondary },
    button: { alignSelf: 'stretch' },
});
