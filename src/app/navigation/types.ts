import type { NavigatorScreenParams } from '@react-navigation/native';
export type SectionStackParamList = {
    Home: undefined;
    Heroes: undefined;
    Counterpicks: undefined;
    Profile: undefined;
    Favorites: undefined;
    Hero: { heroId: number };
    Build: { buildId: string };
};
export type TabParamList = {
    HomeTab: NavigatorScreenParams<SectionStackParamList> | undefined;
    HeroesTab: NavigatorScreenParams<SectionStackParamList> | undefined;
    CounterpicksTab: NavigatorScreenParams<SectionStackParamList> | undefined;
    ProfileTab: NavigatorScreenParams<SectionStackParamList> | undefined;
};
export type RootStackParamList = { Main: NavigatorScreenParams<TabParamList> | undefined; Auth: undefined };
