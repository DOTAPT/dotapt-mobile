import { afterEach, expect, test } from '@jest/globals';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { login, register, getSession } from '@/modules/auth/api/auth.api';
import { addFavorite, getFavorites, removeFavorite } from '@/modules/favorites/api/favorites.api';
import { getRecommendations } from '@/modules/counterpicks/api/counterpicks.api';
import { getHeroes, searchHeroes } from '@/modules/heroes/api/heroes.api';
import { setMockScenario } from '@/api';

afterEach(() => setMockScenario('success'));
test('регистрация не выдаёт сессию; созданный аккаунт может войти', async () => {
    const input = { username: 'test-player', email: 'test@dotapt.app', password: 'Test123!' };
    const result = await register(input);
    expect(result).not.toHaveProperty('accessToken');
    const session = await login({ identifier: input.email.toUpperCase(), password: input.password });
    expect((await getSession(session)).userId).toBe(result.userId);
    const saved = await AsyncStorage.getItem('dotapt.demo-accounts.v1');
    expect(saved).not.toContain(input.password);
    await expect(login({ identifier: input.email, password: 'wrong' })).rejects.toMatchObject({ kind: 'unauthorized' });
    await expect(register(input)).rejects.toMatchObject({ kind: 'conflict' });
});
test('избранное изолировано по аккаунтам и повторные операции безопасны', async () => {
    await addFavorite('test-a', 14);
    await addFavorite('test-a', 14);
    expect(await getFavorites('test-a')).toEqual([14]);
    expect(await getFavorites('test-b')).toEqual([]);
    await removeFavorite('test-a', 14);
    await removeFavorite('test-a', 14);
    expect(await getFavorites('test-a')).toEqual([]);
});
test('поиск игнорирует регистр и пробелы, пустой запрос возвращает каталог', async () => {
    expect((await searchHeroes(' INVOK ')).map((hero) => hero.id)).toEqual([74]);
    expect(await searchHeroes('несуществующий герой')).toEqual([]);
    expect(await searchHeroes('')).toEqual(await getHeroes());
});
test('подбор исключает противников и отклоняет неверный состав', async () => {
    expect((await getRecommendations([69, 60])).heroes.every((hero) => ![69, 60].includes(hero.heroId))).toBe(true);
    await expect(getRecommendations([])).rejects.toMatchObject({ kind: 'validation' });
    await expect(getRecommendations([1, 1])).rejects.toMatchObject({ kind: 'validation' });
});
test('ошибка и пустое состояние управляются через общую конфигурацию', async () => {
    setMockScenario('empty');
    expect(await getHeroes()).toEqual([]);
    setMockScenario('error');
    await expect(getHeroes()).rejects.toMatchObject({ kind: 'network' });
});
