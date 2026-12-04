import { expect, jest, test } from '@jest/globals';
import {
    act,
    authenticate,
    data,
    deferred,
    fireEvent,
    heroNames,
    press,
    reply,
    requests,
    screen,
    show,
} from './harness';
import { waitFor } from '@testing-library/react-native';
import { CounterpicksScreen } from '@/modules/counterpicks/screens/CounterpicksScreen';
import { useDraftStore } from '@/modules/counterpicks/store/draft.store';

const endpoint = 'POST /counterpicks/recommendations';
const emptySlot = 'Добавить героя противника';
const result = {
    recommendations: [
        { hero_id: 7, hero_name: 'Doom', score: 2, win_rate: 54, pick_rate: 10 },
        { hero_id: 6, hero_name: 'Mirana', score: 1, win_rate: 51, pick_rate: 9 },
    ],
    patch: '7.39',
    fetched_at: '2026-03-15T12:34:00Z',
    source_updated_at: null,
};
async function start() {
    authenticate();
    data(endpoint, result);
    await show(<CounterpicksScreen />);
    await screen.findByText('Герои противника');
}
async function pick(name: string) {
    await fireEvent.press(screen.getAllByLabelText(emptySlot)[0]);
    await press(name);
    await screen.findByLabelText('Удалить ' + name + ' из состава');
}
test('К11 — шестой герой и повтор не меняют отправленный состав', async () => {
    await start();
    for (const name of heroNames.slice(0, 5)) await pick(name);
    expect(screen.queryAllByLabelText(emptySlot)).toHaveLength(0);
    await act(() => {
        useDraftStore.getState().select(6);
        useDraftStore.getState().select(1);
    });
    await press('Подобрать');
    await screen.findByText('Doom');
    expect(requests).toContainEqual({ key: endpoint, body: { enemy_hero_ids: [1, 2, 3, 4, 5] } });
});
test('К25 — выбор от одного до пяти героев обновляет слоты и доступность анализа', async () => {
    await start();
    expect(screen.getByRole('button', { name: 'Подобрать' })).toBeDisabled();
    for (const [index, name] of heroNames.slice(0, 5).entries()) {
        await pick(name);
        expect(useDraftStore.getState().selectedIds).toEqual(Array.from({ length: index + 1 }, (_, i) => i + 1));
        expect(screen.getAllByLabelText(/^Удалить .+ из состава$/)).toHaveLength(index + 1);
        expect(screen.getByRole('button', { name: 'Подобрать' })).toBeEnabled();
    }
});
test('К12 — рекомендации сохраняют порядок, проценты и время получения', async () => {
    await start();
    await pick('Axe');
    await press('Подобрать');
    await screen.findByText('Doom');
    expect(screen.getAllByText(/^(Doom|Mirana)$/).map((node) => node.children.join(''))).toEqual(['Doom', 'Mirana']);
    expect(screen.getByText('Победы: 54.0% · Частота выбора: 10.0%')).toBeTruthy();
    expect(screen.getByText('Победы: 51.0% · Частота выбора: 9.0%')).toBeTruthy();
    const time = new Date(result.fetched_at).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
    expect(screen.getByText('Статистика OpenDota · Патч 7.39 · Получено: ' + time)).toBeTruthy();
});
test('К13 — запоздавшие рекомендации не появляются после сброса', async () => {
    const pending = deferred<{ data: typeof result }>();
    await start();
    reply(endpoint, () => pending.promise);
    // ждём обработки ответа экраном, прежде чем проверять отсутствие результата
    const resolved = jest.fn(useDraftStore.getState().resolve);
    await act(() => useDraftStore.setState({ resolve: resolved }));
    await pick('Axe');
    await press('Подобрать');
    await screen.findByText('Подбираем героев…');
    await press('Сбросить');
    pending.resolve({ data: result });
    await waitFor(() => expect(resolved).toHaveBeenCalled());
    expect(screen.queryByText('Doom')).toBeNull();
    expect(screen.getByText('Выберите состав противника')).toBeTruthy();
    expect(screen.getAllByLabelText(emptySlot)).toHaveLength(5);
});
test('К26 — новый анализ после сброса использует новый состав', async () => {
    await start();
    await pick('Axe');
    await press('Подобрать');
    await screen.findByText('Doom');
    await press('Сбросить');
    expect(screen.queryByText('Doom')).toBeNull();
    expect(screen.getAllByLabelText(emptySlot)).toHaveLength(5);
    await pick('Pudge');
    await press('Подобрать');
    await screen.findByText('Doom');
    expect(requests.filter((request) => request.key === endpoint).map((request) => request.body)).toEqual([
        { enemy_hero_ids: [1] },
        { enemy_hero_ids: [2] },
    ]);
});
