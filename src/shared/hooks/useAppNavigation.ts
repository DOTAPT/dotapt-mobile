import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList, SectionStackParamList } from '@/app/navigation/types';
export const useRootNavigation = () => useNavigation<NativeStackNavigationProp<RootStackParamList>>();
export const useSectionNavigation = () => useNavigation<NativeStackNavigationProp<SectionStackParamList>>();
