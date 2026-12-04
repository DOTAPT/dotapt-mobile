import Constants from 'expo-constants';
import { Platform } from 'react-native';

const apiUrl = process.env.EXPO_PUBLIC_API_URL?.trim().replace(/\/+$/, '') ?? '';
const metroHost = Constants.expoConfig?.hostUri;
const devApiUrl = Platform.OS === 'web' ? '/_dotapt/api' : metroHost ? `http://${metroHost}/_dotapt/api` : apiUrl;

export const env = {
    apiUrl,
    requestUrl: __DEV__ && process.env.NODE_ENV !== 'test' ? devApiUrl : apiUrl,
    useMockApi: process.env.EXPO_PUBLIC_USE_MOCK_API === 'true',
    mockScenario: process.env.EXPO_PUBLIC_MOCK_SCENARIO ?? 'success',
    requestTimeoutMs: 25000,
} as const;
