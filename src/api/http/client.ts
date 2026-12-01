import { create, isAxiosError } from 'axios';
import { env } from '../config/env';
import { ApiError } from './errors';

export const httpClient = create({
    baseURL: env.apiUrl,
    timeout: env.requestTimeoutMs,
    headers: { Accept: 'application/json' },
});

httpClient.interceptors.response.use(
    (response) => response,
    (error: unknown) => {
        if (!isAxiosError(error)) throw new ApiError('Не удалось выполнить запрос.');
        const status = error.response?.status;
        if (status === 401) throw new ApiError('Сессия завершена. Войдите снова.', 'unauthorized');
        if (status === 404) throw new ApiError('Данные не найдены.', 'not-found');
        if (status === 409) throw new ApiError('Данные уже используются.', 'conflict');
        if (status === 422) throw new ApiError('Проверьте введённые данные.', 'validation');
        throw new ApiError(
            error.code === 'ECONNABORTED'
                ? 'Сервер не ответил вовремя. Повторите попытку.'
                : 'Сервис временно недоступен. Повторите попытку.',
        );
    },
);
