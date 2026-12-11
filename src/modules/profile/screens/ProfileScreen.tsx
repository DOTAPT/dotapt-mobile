
import { useEffect, useState } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import { AuthPrompt, useAuthStore } from '@/modules/auth';
import { HeroImage, useHeroes } from '@/modules/heroes';
import { useFavorites } from '@/modules/favorites';
import { errorMessage } from '@/api';
import { Screen } from '@/shared/components/Screen';
import { Header } from '@/shared/components/Header';
import { ErrorState, Loading, Notice, RefreshStatus } from '@/shared/components/Feedback';
import { Button, Icon, Input, Panel, Text } from '@/shared/ui';
import { useSectionNavigation } from '@/shared/hooks/useAppNavigation';
import { colors } from '@/styles';
import { useProfile, useUpdateProfile } from '../hooks/useProfile';

const SAVE_NOTICE_DURATION = 3000;

export const ProfileScreen = () => {
    const signOutNotice = useAuthStore((state) => state.notice);
    const navigation = useSectionNavigation();
    const session = useAuthStore((state) => state.session),
        signOut = useAuthStore((state) => state.signOut);
    const profile = useProfile(),
        favorites = useFavorites(),
        update = useUpdateProfile(),
        heroes = useHeroes();

    const [editing, setEditing] = useState(false),
        [username, setUsername] = useState(''),
        [exiting, setExiting] = useState(false);

    const [feedback, setFeedback] = useState('');
    const [saved, setSaved] = useState(false);
    const [saveProgress] = useState(() => new Animated.Value(1));

    useEffect(() => {
        if (!saved) return;

        saveProgress.setValue(1);

        const animation = Animated.timing(saveProgress, {
            toValue: 0,
            duration: SAVE_NOTICE_DURATION,
            easing: Easing.linear,
            useNativeDriver: false,
        });

        animation.start();

        const timeout = setTimeout(() => {
            setSaved(false);
        }, SAVE_NOTICE_DURATION);

        return () => {
            clearTimeout(timeout);
            animation.stop();
        };
    }, [saved, saveProgress]);

    const exit = async () => {
        setSaved(false);
        setExiting(true);

        try {
            await signOut();
        } catch {
            setFeedback('Не удалось очистить сохранённую сессию. Попробуйте выйти ещё раз.');
        } finally {
            setExiting(false);
        }
    };

    return (
        <Screen>
            <Header title="Профиль" />

            {!session ? (
                <>
                    <AuthPrompt message="Сохраните любимых героев и получите доступ к подбору и сборкам." />
                    {!!(feedback || signOutNotice) && <Notice text={feedback || signOutNotice!} />}
                </>
            ) : profile.isPending ? (
                <Loading />
            ) : !profile.data ? (
                <ErrorState error={profile.error} retry={() => void profile.refetch()} />
            ) : (
                <>
                    <RefreshStatus
                        fetching={profile.isRefetching}
                        error={profile.error}
                        retry={() => void profile.refetch()}
                    />

                    <Panel contentStyle={styles.profile}>
                        <HeroImage
                            source={heroes.data?.find((hero) => hero.id === 67)?.image}
                            label="Аватар профиля"
                            style={styles.avatar}
                        />
                        <View style={styles.flex}>
                            <Text style={styles.username}>{profile.data.username}</Text>
                            <Text style={styles.email}>{profile.data.email}</Text>
                        </View>
                    </Panel>

                    <View style={styles.actions}>
                        {editing ? (
                            <View style={styles.editForm}>
                                <Input
                                    label="Имя пользователя"
                                    icon="user"
                                    value={username}
                                    maxLength={64}
                                    onChangeText={setUsername}
                                    editable={!update.isPending}
                                />

                                {update.isError && <Notice text={errorMessage(update.error)} error />}

                                <Button
                                    title="Сохранить"
                                    disabled={!username.trim()}
                                    loading={update.isPending}
                                    onPress={() =>
                                        update.mutate(username, {
                                            onSuccess: () => {
                                                setEditing(false);
                                                setFeedback('');
                                                saveProgress.setValue(1);
                                                setSaved(true);
                                            },
                                        })
                                    }
                                />

                                <Button
                                    title="Отмена"
                                    secondary
                                    disabled={update.isPending}
                                    onPress={() => {
                                        setEditing(false);
                                        update.reset();
                                    }}
                                />
                            </View>
                        ) : (
                            <Panel
                                contentStyle={styles.row}
                                onPress={() => {
                                    setUsername(profile.data.username);
                                    setEditing(true);
                                    setFeedback('');
                                    setSaved(false);
                                    update.reset();
                                }}
                            >
                                <Icon name="edit" />
                                <Text style={styles.flex}>Редактировать профиль</Text>
                                <Icon name="chevron" size={17} />
                            </Panel>
                        )}

                        <Panel contentStyle={styles.row} onPress={() => navigation.navigate('Favorites')}>
                            <Icon name="heart" />
                            <Text style={styles.flex}>Избранное</Text>
                            <Text style={styles.count}>{favorites.data?.length ?? '—'}</Text>
                            <Icon name="chevron" size={17} />
                        </Panel>

                        {favorites.isError && (
                            <ErrorState error={favorites.error} retry={() => void favorites.refetch()} />
                        )}

                        <Panel
                            contentStyle={styles.row}
                            disabled={exiting || update.isPending}
                            onPress={() => void exit()}
                        >
                            <Icon name="logout" />
                            <Text>{exiting ? 'Выходим…' : 'Выйти'}</Text>
                        </Panel>

                        {!!feedback && <Notice text={feedback} />}

                        {saved && (
                            <Panel accent={false} contentStyle={styles.savedNotice}>
                                <View pointerEvents="none" style={styles.savedTrack}>
                                    <Animated.View
                                        style={[
                                            styles.savedProgress,
                                            {
                                                width: saveProgress.interpolate({
                                                    inputRange: [0, 1],
                                                    outputRange: ['0%', '100%'],
                                                }),
                                            },
                                        ]}
                                    />
                                </View>

                                <Text accessibilityLiveRegion="polite" style={styles.savedText}>
                                    Профиль сохранён.
                                </Text>
                            </Panel>
                        )}
                    </View>
                </>
            )}
        </Screen>
    );
};

const styles = StyleSheet.create({
    profile: { flexDirection: 'row', alignItems: 'center', gap: 18, paddingVertical: 20 },
    flex: { flex: 1 },
    avatar: { width: 66, height: 66, borderRadius: 33, borderWidth: 1, borderColor: colors.primary },
    username: { fontWeight: '700', fontSize: 17, lineHeight: 24 },
    email: { fontSize: 12, color: colors.textSecondary, marginTop: 4 },
    actions: { gap: 12, marginTop: 18 },
    row: { flexDirection: 'row', alignItems: 'center', gap: 16, minHeight: 52 },
    count: { backgroundColor: '#FFFFFF09', borderRadius: 4, paddingHorizontal: 8, color: colors.textSecondary },
    editForm: { gap: 12 },
    note: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 16 },
    noteText: { flex: 1, fontSize: 12, fontStyle: 'italic', color: colors.textSecondary, textAlign: 'center' },

    savedNotice: {
        position: 'relative',
        paddingVertical: 14,
        overflow: 'hidden',
    },
    savedTrack: {
        position: 'absolute',
        top: 4,
        bottom: 4,
        left: 4,
        right: 4,
        borderRadius: 6,
        overflow: 'hidden',
    },
    savedProgress: {
        height: '100%',
        backgroundColor: 'rgba(34, 197, 94, 0.18)',
    },
    savedText: {
        color: colors.text,
        textAlign: 'center',
        fontSize: 13,
        fontWeight: '500',
    },
});
