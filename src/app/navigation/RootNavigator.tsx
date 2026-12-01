import { DarkTheme, NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { HomeScreen } from '@/modules/home';
import { AuthScreen } from '@/modules/auth/screens/AuthScreen';
import { useAuthStore } from '@/modules/auth';
import { HeroesScreen } from '@/modules/heroes/screens/HeroesScreen';
import { HeroScreen } from '@/modules/heroes/screens/HeroScreen';
import { BuildScreen } from '@/modules/builds/screens/BuildScreen';
import { CounterpicksScreen } from '@/modules/counterpicks/screens/CounterpicksScreen';
import { ProfileScreen } from '@/modules/profile/screens/ProfileScreen';
import { FavoritesScreen } from '@/modules/favorites/screens/FavoritesScreen';
import { Screen } from '@/shared/components/Screen';
import { Loading } from '@/shared/components/Feedback';
import { Icon, type IconName } from '@/shared/ui';
import { colors } from '@/styles';
import type { RootStackParamList, SectionStackParamList, TabParamList } from './types';

const Root = createNativeStackNavigator<RootStackParamList>();
const Stack = createNativeStackNavigator<SectionStackParamList>();
const Tab = createBottomTabNavigator<TabParamList>();

const sectionComponents = {
    Home: HomeScreen,
    Heroes: HeroesScreen,
    Counterpicks: CounterpicksScreen,
    Profile: ProfileScreen,
};
const Section = ({ name }: { name: keyof typeof sectionComponents }) => (
    <Stack.Navigator
        screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: colors.background },
            animation: 'slide_from_right',
        }}
    >
        <Stack.Screen name={name} component={sectionComponents[name]} />
        <Stack.Screen name="Hero" component={HeroScreen} />
        <Stack.Screen name="Build" component={BuildScreen} />
        <Stack.Screen name="Favorites" component={FavoritesScreen} />
    </Stack.Navigator>
);
const HomeStack = () => <Section name="Home" />;
const HeroesStack = () => <Section name="Heroes" />;
const CounterpicksStack = () => <Section name="Counterpicks" />;
const ProfileStack = () => <Section name="Profile" />;
const icons: Record<keyof TabParamList, IconName> = {
    HomeTab: 'home',
    HeroesTab: 'shield',
    CounterpicksTab: 'swords',
    ProfileTab: 'user',
};
const MainTabs = () => {
    const insets = useSafeAreaInsets();
    const navigationVersion = useAuthStore((state) => state.navigationVersion);
    return (
        <Tab.Navigator
            initialRouteName={navigationVersion > 0 ? 'ProfileTab' : 'HomeTab'}
            screenOptions={({ route }) => ({
                headerShown: false,
                tabBarActiveTintColor: colors.primary,
                tabBarInactiveTintColor: colors.textSecondary,
                tabBarStyle: [styles.tabBar, { height: 64 + insets.bottom, paddingBottom: Math.max(insets.bottom, 8) }],
                tabBarLabelPosition: 'below-icon',
                tabBarLabelStyle: styles.tabLabel,
                tabBarIcon: ({ focused, color }) => (
                    <View style={styles.tabIcon}>
                        <Icon name={icons[route.name]} size={23} color={color} />
                        {focused && <View style={styles.indicator} />}
                    </View>
                ),
                sceneStyle: { backgroundColor: colors.background },
            })}
        >
            <Tab.Screen name="HomeTab" component={HomeStack} options={{ title: 'Главная' }} />
            <Tab.Screen name="HeroesTab" component={HeroesStack} options={{ title: 'Герои' }} />
            <Tab.Screen name="CounterpicksTab" component={CounterpicksStack} options={{ title: 'Подбор' }} />
            <Tab.Screen name="ProfileTab" component={ProfileStack} options={{ title: 'Профиль' }} />
        </Tab.Navigator>
    );
};

export const RootNavigator = () => {
    const { status, session, navigationVersion } = useAuthStore();
    if (status === 'loading')
        return (
            <Screen>
                <Loading label="Подготавливаем приложение…" />
            </Screen>
        );
    return (
        <NavigationContainer
            theme={{
                ...DarkTheme,
                colors: {
                    ...DarkTheme.colors,
                    primary: colors.primary,
                    background: colors.background,
                    card: colors.background,
                    text: colors.text,
                },
            }}
        >
            <Root.Navigator
                screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}
            >
                <Root.Screen name="Main" component={MainTabs} navigationKey={`main-${navigationVersion}`} />
                {!session && <Root.Screen name="Auth" component={AuthScreen} options={{ presentation: 'card' }} />}
            </Root.Navigator>
        </NavigationContainer>
    );
};
const styles = StyleSheet.create({
    tabBar: { backgroundColor: '#0C1117', borderTopColor: '#262B33', paddingTop: 6 },
    tabLabel: { fontSize: 10, paddingBottom: 3 },
    tabIcon: { alignItems: 'center' },
    indicator: { position: 'absolute', height: 2, width: 30, bottom: -19, backgroundColor: colors.primary },
});
