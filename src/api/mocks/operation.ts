import { env } from '../config/env';
import { ApiError } from '../http/errors';

let scenarioOverride: 'success' | 'error' | 'empty' | undefined;

export const setMockScenario = (scenario: typeof scenarioOverride) => {
    scenarioOverride = scenario;
};
export const isEmptyScenario = () => (scenarioOverride ?? env.mockScenario) === 'empty';

export async function mockOperation<T>(name: string, action: () => T | Promise<T>): Promise<T> {
    if (!env.useMockApi) {
        throw new ApiError(
            env.apiUrl
                ? `Операция ${name} ожидает согласования API с бэкендом.`
                : 'Укажите EXPO_PUBLIC_API_URL для работы с сервером.',
            'configuration',
        );
    }
    await new Promise<void>((resolve) => setTimeout(resolve, 350));
    if ((scenarioOverride ?? env.mockScenario) === 'error') {
        throw new ApiError('Сервис временно недоступен. Повторите попытку.');
    }
    return action();
}
