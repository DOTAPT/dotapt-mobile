import { expect, test } from '@jest/globals';
import { show, screen, input, reply, data, heroes, deferred, press } from './harness';
import { AxiosError } from 'axios';
import { waitFor } from '@testing-library/react-native';
import { HeroesScreen } from '@/modules/heroes/screens/HeroesScreen';

test('К09 — каталог показывает имя и изображение без дублей', async () => {
    await show(<HeroesScreen />);
    await screen.findByText('Pudge');
    expect(screen.getAllByText('Pudge')).toHaveLength(1);
    expect(
        screen.getAllByLabelText('Pudge').some((node) => JSON.stringify(node.props.source)?.includes('Pudge.png')),
    ).toBe(true);
});
test('К10 — поиск по части имени, затем пустой результат', async () => {
    await show(<HeroesScreen />);
    await screen.findByText('Axe');
    await input('Поиск героя', 'pUd');
    await waitFor(() => expect(screen.queryByText('Axe')).toBeNull());
    expect(screen.getByText('Pudge')).toBeTruthy();
    await input('Поиск героя', 'not-present');
    await screen.findByText('Герои не найдены');
    expect(screen.queryByText('Pudge')).toBeNull();
});
test('К20 — повтор запроса восстанавливает каталог', async () => {
    reply('GET /heroes', () => {
        throw new AxiosError('timeout', 'ECONNABORTED');
    });
    await show(<HeroesScreen />);
    await screen.findByText(/Сервер не ответил вовремя/);
    data('GET /heroes', { heroes });
    await press('Повторить');
    await screen.findByText('Pudge');
    expect(screen.queryByText('Повторить')).toBeNull();
});
test('К28 — данные сменяют индикатор загрузки', async () => {
    const pending = deferred<{ data: unknown }>();
    reply('GET /heroes', () => pending.promise);
    await show(<HeroesScreen />);
    expect(screen.getByText('Загрузка…')).toBeTruthy();
    pending.resolve({ data: { heroes } });
    await screen.findByText('Pudge');
    expect(screen.queryByText('Загрузка…')).toBeNull();
    expect(screen.queryByText('Повторить')).toBeNull();
});

test.todo('К22 — выбор ограничен разрешёнными значениями фильтра и сортировки (элементы выбора отсутствуют)');

test('К27 — поиск pUd оставляет только Pudge, очистка возвращает каталог', async () => {
    await show(<HeroesScreen />);
    await screen.findByText('Axe');
    await input('Поиск героя', 'pUd');
    await waitFor(() => {
        for (const hero of heroes.filter((hero) => hero.name !== 'Pudge'))
            expect(screen.queryByText(hero.name)).toBeNull();
    });
    expect(screen.getByText('Pudge')).toBeTruthy();
    await input('Поиск героя', '');
    await screen.findByText('Axe');
});
