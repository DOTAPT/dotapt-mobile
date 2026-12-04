import { afterEach, beforeEach, jest } from '@jest/globals';
import React from 'react';
import * as secure from 'expo-secure-store';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react-native';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { NavigationContainer, NavigationRouteContext } from '@react-navigation/native';
import { AxiosError, type AxiosAdapter, type AxiosResponse } from 'axios';
import { httpClient, publicHttpClient } from '@/api';
import { useAuthStore } from '@/modules/auth/store/auth.store';
import { useDraftStore } from '@/modules/counterpicks/store/draft.store';

jest.mock('@/api/config/env', () => ({
    env: { apiUrl: 'https://test.invalid/api', requestUrl: 'https://test.invalid/api', useMockApi: false },
}));
jest.mock(
    'react-native-safe-area-context',
    () =>
        jest.requireActual<{ default: typeof import('react-native-safe-area-context') }>(
            'react-native-safe-area-context/jest/mock',
        ).default,
);
jest.mock('expo-image', () => ({ Image: jest.requireActual<typeof import('react-native')>('react-native').Image }));
jest.mock('expo-secure-store', () => ({
    getItemAsync: jest.fn(),
    setItemAsync: jest.fn(),
    deleteItemAsync: jest.fn(),
}));

export const tokens = { userId: '7', accessToken: 'test-access', refreshToken: 'test-refresh' };
export const profile = { id: 7, username: 'Player', email: 'player@example.org' };
export const heroNames = ['Axe', 'Pudge', 'Invoker', 'Lina', 'Bane', 'Mirana', 'Doom'];
export const heroes = heroNames.map((name, i) => ({
    id: i + 1,
    name,
    image_url: 'https://test.invalid/' + name + '.png',
}));
export const patches = [
    { id: 2, version: '7.39', release_date: '2026-03-10', details_url: 'https://example.org/7.39' },
    { id: 1, version: '7.38', release_date: '2026-03-01', details_url: null },
];
type Reply = { data: unknown; status?: number };
type Handler = (body: unknown) => Reply | Promise<Reply>;
let routes: Map<string, Handler>;
export function reply(key: string, handler: Handler) {
    routes.set(key, handler);
}
export function data(key: string, value: unknown) {
    reply(key, () => ({ data: value }));
}
export const requests: { key: string; body: unknown }[] = [];
const adapter: AxiosAdapter = async (config) => {
    const key = config.method?.toUpperCase() + ' ' + config.url;
    const body = typeof config.data === 'string' ? JSON.parse(config.data) : config.data;
    requests.push({ key, body });
    const route = routes.get(key);
    if (!route) throw new Error('Unconfigured test request: ' + key);
    const { data, status = 200 } = await route(body);
    const response: AxiosResponse = { data, status, config, statusText: String(status), headers: {} };
    if (status >= 400) throw new AxiosError('Test HTTP ' + status, undefined, config, undefined, response);
    return response;
};
export function deferred<T>() {
    let resolve!: (value: T) => void;
    const promise = new Promise<T>((done) => {
        resolve = done;
    });
    return { promise, resolve };
}
let client: QueryClient;
beforeEach(() => {
    routes = new Map();
    requests.length = 0;
    httpClient.defaults.adapter = publicHttpClient.defaults.adapter = adapter;
    client = new QueryClient({
        defaultOptions: { queries: { retry: false, gcTime: Infinity }, mutations: { retry: false } },
    });
    useAuthStore.setState(useAuthStore.getInitialState());
    useAuthStore.setState({ status: 'guest' });
    useDraftStore.setState(useDraftStore.getInitialState());
    jest.mocked(secure.getItemAsync).mockReset().mockResolvedValue(null);
    jest.mocked(secure.setItemAsync).mockReset().mockResolvedValue(undefined);
    jest.mocked(secure.deleteItemAsync).mockReset().mockResolvedValue(undefined);
    data('GET /heroes', { heroes });
    data('GET /profile', profile);
    data('GET /favorites', { heroes: [] });
    data('GET /auth/session', { valid: true, user_id: 7 });
    data('GET /patches', { patches });
    data('GET /heroes/1/builds', { hero_id: 1, patch: null, builds: [] });
});
afterEach(async () => {
    await cleanup();
    client.clear();
    jest.restoreAllMocks();
});
export function authenticate() {
    jest.mocked(secure.getItemAsync).mockResolvedValue(JSON.stringify(tokens));
    useAuthStore.setState({ status: 'authenticated', session: tokens });
}
export async function show(element: React.ReactElement, params: Record<string, unknown> = {}, root = false) {
    return render(
        <QueryClientProvider client={client}>
            {root ? (
                element
            ) : (
                <NavigationContainer>
                    <NavigationRouteContext.Provider value={{ key: 'test', name: 'test', params }}>
                        {element}
                    </NavigationRouteContext.Provider>
                </NavigationContainer>
            )}
        </QueryClientProvider>,
    );
}
export async function press(text: string | RegExp) {
    await fireEvent.press(await screen.findByText(text));
}
export async function input(label: string, value: string) {
    await fireEvent.changeText(screen.getByPlaceholderText(label), value);
}
export { act, screen, fireEvent, secure };
