import { afterEach, expect, jest, test } from '@jest/globals';
import { ApiError, credentialsStorage } from '@/api';
import * as authApi from '@/modules/auth/api/auth.api';
import { useAuthStore } from '@/modules/auth/store/auth.store';
const session = { userId: 'demo-1', accessToken: 'demo-access:demo-1', refreshToken: 'demo-refresh:demo-1' };
afterEach(() => {
    jest.restoreAllMocks();
});
test('временная ошибка проверки не удаляет сохранённые токены', async () => {
    jest.spyOn(credentialsStorage, 'read').mockResolvedValue(session);
    const clear = jest.spyOn(credentialsStorage, 'clear').mockResolvedValue();
    jest.spyOn(authApi, 'getSession').mockRejectedValue(new ApiError('Нет сети'));
    await useAuthStore.getState().restore();
    expect(useAuthStore.getState().status).toBe('error');
    expect(useAuthStore.getState().session).toBeNull();
    expect(clear).not.toHaveBeenCalled();
});
test('окончательный отказ проверки удаляет недействительную сессию', async () => {
    jest.spyOn(credentialsStorage, 'read').mockResolvedValue(session);
    const clear = jest.spyOn(credentialsStorage, 'clear').mockResolvedValue();
    jest.spyOn(authApi, 'getSession').mockRejectedValue(new ApiError('Войдите снова', 'unauthorized'));
    await useAuthStore.getState().restore();
    expect(clear).toHaveBeenCalledTimes(1);
    expect(useAuthStore.getState().status).toBe('guest');
});
test('выход при сетевой ошибке очищает локальную сессию и не заявляет об отзыве на сервере', async () => {
    useAuthStore.setState({ status: 'authenticated', session });
    jest.spyOn(authApi, 'logout').mockRejectedValue(new ApiError('Нет сети'));
    const clear = jest.spyOn(credentialsStorage, 'clear').mockResolvedValue();
    expect(await useAuthStore.getState().signOut()).toBe(false);
    expect(clear).toHaveBeenCalled();
    expect(useAuthStore.getState().session).toBeNull();
    expect(useAuthStore.getState().notice).toContain('не подтверждён');
});
test('ошибка защищённого хранилища при очистке не оставляет запуск в loading', async () => {
    jest.spyOn(credentialsStorage, 'read').mockResolvedValue(session);
    jest.spyOn(credentialsStorage, 'clear').mockRejectedValue(new Error('Хранилище недоступно'));
    jest.spyOn(authApi, 'getSession').mockRejectedValue(new ApiError('Войдите снова', 'unauthorized'));
    await expect(useAuthStore.getState().restore()).resolves.toBeUndefined();
    expect(useAuthStore.getState().status).toBe('error');
    expect(useAuthStore.getState().bootstrapError).toBeInstanceOf(Error);
});
