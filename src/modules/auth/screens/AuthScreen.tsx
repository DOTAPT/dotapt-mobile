import { useEffect, useRef, useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { Pressable, StyleSheet, View } from 'react-native';
import { env, errorMessage } from '@/api';
import { Screen } from '@/shared/components/Screen';
import { Brand } from '@/shared/components/Header';
import { Notice } from '@/shared/components/Feedback';
import { Button, Icon, IconButton, Input, Panel, Text } from '@/shared/ui';
import { useRootNavigation } from '@/shared/hooks/useAppNavigation';
import { colors } from '@/styles';
import { login, register } from '../api/auth.api';
import { useAuthStore } from '../store/auth.store';

export const AuthScreen = () => {
    const navigation = useRootNavigation();
    const signIn = useAuthStore((state) => state.signIn);
    const [mode, setMode] = useState<'login' | 'register'>('login');
    const [identifier, setIdentifier] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [success, setSuccess] = useState('');
    const generation = useRef(0);
    useEffect(
        () => () => {
            generation.current += 1;
        },
        [],
    );
    const mutation = useMutation({
        mutationFn: async () => {
            const requestGeneration = generation.current;
            if (mode === 'register') {
                const result = await register({ username: identifier, email, password });
                if (generation.current !== requestGeneration) return;
                setSuccess(result.message);
                setMode('login');
                setErrors({});
                setPassword('');
            } else {
                const session = await login({ identifier, password });
                if (generation.current !== requestGeneration) return;
                await signIn(session);
            }
        },
    });
    const submit = () => {
        const next: Record<string, string> = {};
        if (mode === 'register' && identifier.trim().length > 64) next.identifier = 'Не более 64 символов.';
        if (
            Array.from(password).reduce((bytes, char) => {
                const code = char.codePointAt(0)!;
                return bytes + (code <= 0x7f ? 1 : code <= 0x7ff ? 2 : code <= 0xffff ? 3 : 4);
            }, 0) > 72
        )
            next.password = 'Пароль не должен превышать 72 байта.';
        if (!identifier.trim()) next.identifier = mode === 'login' ? 'Введите email или логин.' : 'Введите логин.';
        if (mode === 'register' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()))
            next.email = 'Введите корректный email.';
        if (!password) next.password = 'Введите пароль.';
        else if (mode === 'register' && password.length < 8) next.password = 'Не менее 8 символов.';
        setErrors(next);
        setSuccess('');
        mutation.reset();
        if (!Object.keys(next).length) mutation.mutate();
    };
    const switchMode = () => {
        generation.current += 1;
        setMode((value) => (value === 'login' ? 'register' : 'login'));
        setErrors({});
        setSuccess('');
        setPassword('');
        mutation.reset();
    };
    return (
        <Screen auth>
            <View style={styles.back}>
                <IconButton name="back" label="Назад" onPress={() => navigation.goBack()} />
            </View>
            <Brand />
            <View style={styles.badge}>
                <Panel contentStyle={styles.badgeContent}>
                    <Icon name={mode === 'login' ? 'logout' : 'user'} color={colors.primary} size={19} />
                    <Text>{mode === 'login' ? 'Вход' : 'Регистрация'}</Text>
                </Panel>
            </View>
            <View style={styles.form}>
                {!!success && <Notice text={success} />}
                <Input
                    key={`${mode}-identifier`}
                    label={mode === 'login' ? 'Email или логин' : 'Логин'}
                    icon="user"
                    value={identifier}
                    onChangeText={setIdentifier}
                    error={errors.identifier}
                    editable={!mutation.isPending}
                    autoComplete="username"
                />
                {mode === 'register' && (
                    <Input
                        label="Email"
                        icon="mail"
                        keyboardType="email-address"
                        autoComplete="email"
                        value={email}
                        onChangeText={setEmail}
                        error={errors.email}
                        editable={!mutation.isPending}
                    />
                )}
                <Input
                    key={`${mode}-password`}
                    label="Пароль"
                    icon="lock"
                    password
                    value={password}
                    onChangeText={setPassword}
                    error={errors.password}
                    editable={!mutation.isPending}
                    autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                    returnKeyType="go"
                    onSubmitEditing={submit}
                />
                {mutation.isError && <Notice text={errorMessage(mutation.error)} error />}
                <View style={styles.submit}>
                    <Button
                        title={mode === 'login' ? 'Войти' : 'Зарегистрироваться'}
                        loading={mutation.isPending}
                        onPress={submit}
                    />
                </View>
                <Pressable
                    onPress={switchMode}
                    disabled={mutation.isPending}
                    accessibilityRole="button"
                    style={styles.switch}
                >
                    <Text style={styles.switchText}>
                        {mode === 'login' ? 'Нет аккаунта? <Зарегистрироваться' : 'Уже есть аккаунт? Войти'}
                    </Text>
                </Pressable>
                {env.useMockApi && <Text style={styles.demo}>Демо: player@dotapt.app / Demo123!</Text>}
            </View>
        </Screen>
    );
};
const styles = StyleSheet.create({
    back: { paddingTop: 16, alignSelf: 'flex-start' },
    badge: { alignSelf: 'center', marginBottom: 30 },
    badgeContent: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 8, paddingHorizontal: 20 },
    form: { gap: 16, paddingTop: 4 },
    submit: { marginTop: 10 },
    switch: { minHeight: 44, alignItems: 'center', justifyContent: 'center' },
    switchText: { color: colors.textSecondary, textAlign: 'center', fontSize: 13 },
    demo: { textAlign: 'center', color: colors.textSecondary, fontSize: 11 },
});
