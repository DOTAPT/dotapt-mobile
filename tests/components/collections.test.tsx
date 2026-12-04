import { expect, jest, test } from '@jest/globals';
import { show, screen, press, data, reply, requests, authenticate, fireEvent, patches } from './harness';
import { Linking } from 'react-native';
import { waitFor } from '@testing-library/react-native';
import { PatchesSheet } from '@/modules/patches/components/PatchesSheet';
import { HomeScreen } from '@/modules/home/screens/HomeScreen';
import { BuildScreen } from '@/modules/builds/screens/BuildScreen';
import { FavoritesScreen } from '@/modules/favorites/screens/FavoritesScreen';
import { HeroScreen } from '@/modules/heroes/screens/HeroScreen';

test('К14 — метка карточки и список избранного меняются после ответа сервера', async () => {
    authenticate();
    let saved = false;
    reply('GET /favorites', () => ({ data: { heroes: saved ? [{ hero_id: 1, details_available: true }] : [] } }));
    reply('PUT /favorites/1', () => {
        saved = true;
        return { data: {} };
    });
    reply('DELETE /favorites/1', () => {
        saved = false;
        return { data: null, status: 204 };
    });
    const card = await show(<HeroScreen />, { heroId: 1 });
    await waitFor(() => expect(screen.getByLabelText('Добавить в избранное')).toBeEnabled());
    await fireEvent.press(screen.getByLabelText('Добавить в избранное'));
    await screen.findByLabelText('Удалить из избранного');
    await card.unmount();
    await show(<FavoritesScreen />);
    await screen.findByText('Axe');
    await fireEvent.press(screen.getByLabelText('Удалить Axe из избранного'));
    await screen.findByText('Пока нет избранных героев');
    expect(requests.map((r) => r.key)).toEqual(expect.arrayContaining(['PUT /favorites/1', 'DELETE /favorites/1']));
});
test('К15 — герой без подробностей виден по ID и удаляется', async () => {
    authenticate();
    data('GET /favorites', { heroes: [{ hero_id: 99, details_available: false }] });
    reply('DELETE /favorites/99', () => {
        data('GET /favorites', { heroes: [] });
        return { status: 204, data: null };
    });
    await show(<FavoritesScreen />);
    await screen.findByText('Герой #99');
    await fireEvent.press(screen.getByLabelText('Удалить героя из избранного'));
    await screen.findByText('Пока нет избранных героев');
});
test('К16 — покупки, способности и таланты выбранной сборки идут по порядку', async () => {
    authenticate();
    data('GET /builds/1%3A101', {
        id: '1:101',
        hero_id: 1,
        name: 'Матч 101',
        patch: '7.39',
        items: [
            { id: 'blink', order: 2, time: 90 },
            { id: 'boots', order: 1, time: 5 },
        ],
        abilities: [
            { id: 9, name: 'axe_hunger', order: 3 },
            { id: 7, name: 'axe_call', order: 1 },
        ],
        talents: [
            { id: 10, name: 'special_bonus_speed', order: 4 },
            { id: 8, name: 'special_bonus_hp', order: 2 },
        ],
    });
    await show(<BuildScreen />, { buildId: '1:101' });
    await screen.findByText('Матч 101');
    expect(screen.getAllByText(/#[12] · (boots|blink)/).map((n) => n.children.join(''))).toEqual([
        '#1 · boots · 0:05',
        '#2 · blink · 1:30',
    ]);
    expect(screen.getAllByText(/#[13] · axe /).map((node) => node.children.join(''))).toEqual([
        '#1 · axe call',
        '#3 · axe hunger',
    ]);
    expect(screen.getAllByText(/#[24] · special bonus /).map((node) => node.children.join(''))).toEqual([
        '#2 · special bonus hp',
        '#4 · special bonus speed',
    ]);
});
async function openPatch(url: string | null) {
    data('GET /patches/2', { ...patches[0], details_url: url });
    const open = jest.spyOn(Linking, 'openURL').mockClear().mockResolvedValue(undefined);
    await show(<PatchesSheet visible onClose={() => {}} />);
    await press('7.39');
    return open;
}
test('К17 — открывается подтверждённая HTTPS-ссылка', async () => {
    const url = 'https://example.org/release';
    const open = await openPatch(url);
    await waitFor(() => expect(open).toHaveBeenCalledWith(url));
    expect(screen.getByText('Сведения о патчах')).toBeTruthy();
});
test.each([null, 'ftp://example.org/release'])('К18 — недоступная ссылка %s', async (url) => {
    const open = await openPatch(url);
    await screen.findByText('Ссылка на описание недоступна.');
    expect(open).not.toHaveBeenCalled();
});
test('К21 — дни после патча по фиксированным часам; неизвестная дата TI', async () => {
    jest.spyOn(Date, 'now').mockReturnValue(Date.parse('2026-03-15T00:00:00Z'));
    await show(<HomeScreen />);
    await screen.findByText('5');
    expect(screen.getByText('Версия 7.39')).toBeTruthy();
    expect(screen.getByText('Дата турнира не указана')).toBeTruthy();
    expect(screen.getByText('—')).toBeTruthy();
});
test.todo('К21 — дни до TI при известной дате турнира (дата отсутствует в контракте)');
test.each([
    { order: 'сначала новые', rows: patches },
    { order: 'сначала старые', rows: [...patches].reverse() },
])('К23 — новые версии показаны первыми (ответ API: $order)', async ({ rows }) => {
    data('GET /patches', { patches: rows });
    await show(<PatchesSheet visible onClose={() => {}} />);
    await screen.findByText('7.39');
    expect(screen.getAllByText(/^7\.3[89]$/).map((node) => node.children.join(''))).toEqual(['7.39', '7.38']);
    expect(screen.getByText('2026-03-10')).toBeTruthy();
    expect(screen.getByText('2026-03-01')).toBeTruthy();
});
