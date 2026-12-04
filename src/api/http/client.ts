import { create, isAxiosError, type AxiosRequestConfig, type InternalAxiosRequestConfig } from 'axios';
import { env } from '../config/env';
import { ApiError } from './errors';
import { credentialsStorage, type Credentials } from '../storage/credentials';

const config = {
    baseURL: env.requestUrl,
    timeout: env.requestTimeoutMs,
    headers: { Accept: 'application/json' },
};
export const httpClient = create(config);
export const publicHttpClient = create(config);
type AuthRequest = InternalAxiosRequestConfig & { retried?: boolean; session?: Credentials; expectedUserId?: string };
export const userRequest = (userId: string): AxiosRequestConfig & { expectedUserId: string } => ({
    expectedUserId: userId,
});
let handlers: { expired: () => void; renewed: (session: Credentials) => void } | undefined;
export const setSessionHandlers = (value: typeof handlers) => {
    handlers = value;
};

publicHttpClient.interceptors.request.use((request) => {
    if (!env.apiUrl || !/^https?:\/\//.test(env.apiUrl))
        throw new ApiError('Укажите корректный EXPO_PUBLIC_API_URL.', 'configuration');
    return request;
});

let refreshing: { token: string; promise: Promise<Credentials> } | undefined;
export async function renewSession(saved: Credentials): Promise<Credentials> {
    if (refreshing?.token === saved.refreshToken) return refreshing.promise;
    const promise = (async () => {
        const { data } = await publicHttpClient.post<{ access_token: string }>('/auth/refresh', {
            refresh_token: saved.refreshToken,
        });
        if (!data.access_token || typeof data.access_token !== 'string')
            throw new ApiError('Сервер вернул некорректную сессию.', 'configuration');
        const current = await credentialsStorage.read();
        if (current?.refreshToken !== saved.refreshToken) throw new ApiError('Сессия изменена.', 'unauthorized');
        const next = { ...saved, accessToken: data.access_token };
        await credentialsStorage.write(next);
        handlers?.renewed(next);
        return next;
    })();
    const flight = { token: saved.refreshToken, promise };
    refreshing = flight;
    try {
        return await promise;
    } finally {
        if (refreshing === flight) refreshing = undefined;
    }
}
async function expire(saved: Credentials) {
    if ((await credentialsStorage.read())?.refreshToken === saved.refreshToken) {
        await credentialsStorage.clear();
        handlers?.expired();
    }
}
httpClient.interceptors.request.use(async (request: AuthRequest) => {
    if (!env.apiUrl || !/^https?:\/\//.test(env.apiUrl))
        throw new ApiError('Укажите EXPO_PUBLIC_API_URL.', 'configuration');
    const saved = await credentialsStorage.read();
    if (!saved || saved.accessToken.startsWith('demo-access:'))
        throw new ApiError('Войдите в аккаунт сервера.', 'unauthorized');
    if (request.expectedUserId && request.expectedUserId !== saved.userId)
        throw new ApiError('Аккаунт изменился. Повторите действие.', 'unauthorized');
    if (request.session && request.session.refreshToken !== saved.refreshToken)
        throw new ApiError('Сессия изменена.', 'unauthorized');
    request.session = saved;
    request.headers.set('Authorization', `Bearer ${saved.accessToken}`);
    return request;
});
httpClient.interceptors.response.use(
    (response) => response,
    async (error: unknown) => {
        if (isAxiosError(error) && error.response?.status === 401 && error.config) {
            const request: AuthRequest = error.config;
            const saved = request.session;
            if (saved && !request.retried) {
                request.retried = true;
                try {
                    const current = await credentialsStorage.read();
                    if (current?.refreshToken !== saved.refreshToken)
                        throw new ApiError('Сессия изменена.', 'unauthorized');
                    if (current.accessToken === saved.accessToken) await renewSession(saved);
                } catch (refreshError) {
                    if (refreshError instanceof ApiError && refreshError.kind === 'unauthorized') await expire(saved);
                    throw refreshError;
                }
                return httpClient.request(request);
            }
            if (saved) await expire(saved);
        }
        throw error;
    },
);

function normalize(error: unknown): never {
    if (isAxiosError(error)) {
        console.log('[API ERROR]', {
            message: error.message,
            code: error.code,
            baseURL: error.config?.baseURL,
            url: error.config?.url,
            status: error.response?.status,
            data: error.response?.data,
        });
    } // log
    if (error instanceof ApiError) throw error;
    if (!isAxiosError(error)) throw new ApiError('Не удалось выполнить запрос.');
    const status = error.response?.status;
    if (status === 401) throw new ApiError('Неверные данные входа или сессия завершена.', 'unauthorized');
    if (status === 403) throw new ApiError('Недостаточно прав для этого действия.', 'forbidden');
    if (status === 404) throw new ApiError('Данные не найдены.', 'not-found');
    if (status === 409) throw new ApiError('Логин или email уже используются.', 'conflict');
    if (status === 422) throw new ApiError('Проверьте введённые данные.', 'validation');
    throw new ApiError(
        error.code === 'ECONNABORTED'
            ? 'Сервер не ответил вовремя. Повторите попытку.'
            : 'Сервис временно недоступен. Повторите попытку.',
    );
}
publicHttpClient.interceptors.response.use((response) => response, normalize);
httpClient.interceptors.response.use((response) => response, normalize);
