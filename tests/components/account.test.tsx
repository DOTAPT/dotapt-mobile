import { expect, jest, test } from '@jest/globals';
import {
    show,
    screen,
    press,
    input,
    reply,
    data,
    requests,
    authenticate,
    profile,
    secure,
    tokens,
    act,
    fireEvent,
} from './harness';
import { waitFor } from '@testing-library/react-native';
import { AuthScreen } from '@/modules/auth/screens/AuthScreen';
import { ProfileScreen } from '@/modules/profile/screens/ProfileScreen';
import { useAuthStore } from '@/modules/auth/store/auth.store';
import { RootNavigator } from '@/app/navigation/RootNavigator';

async function registration() {
    await show(<AuthScreen />);
    await press('Нет аккаунта? Зарегистрироваться');
    await input('Логин', 'Player');
    await input('Email', profile.email);
    await input('Пароль', 'test-password');
    await press('Зарегистрироваться');
}
test('К01 — успешная регистрация возвращает форму входа', async () => {
    data('POST /auth/register', { user_id: 7 });
    await registration();
    expect(await screen.findByText('Аккаунт создан. Войдите с вашим логином или email.')).toBeTruthy();
    expect(screen.getByPlaceholderText('Email или логин')).toBeTruthy();
    expect(requests).toContainEqual({
        key: 'POST /auth/register',
        body: { username: 'Player', email: profile.email, password: 'test-password' },
    });
});
test('К02 — конфликт регистрации оставляет пользователя в форме', async () => {
    reply('POST /auth/register', () => ({ status: 409, data: {} }));
    await registration();
    await screen.findByText('Логин или email уже используются.');
    expect(screen.getByPlaceholderText('Email')).toBeTruthy();
    expect(screen.queryByPlaceholderText('Email или логин')).toBeNull();
});
async function openProfileTab() {
    await show(<RootNavigator />, {}, true);
    await fireEvent.press(await screen.findByText('Профиль'));
    await screen.findByText('Войдите в DOTAPT');
}
async function submitLogin() {
    await input('Email или логин', profile.email);
    await input('Пароль', 'test-password');
    await press('Войти');
}
test('К03 — вход из гостевого профиля сохраняет сессию и открывает профиль', async () => {
    data('POST /auth/login', { access_token: tokens.accessToken, refresh_token: tokens.refreshToken });
    jest.mocked(secure.setItemAsync).mockImplementation(async (_key, value) => {
        jest.mocked(secure.getItemAsync).mockResolvedValue(value);
    });
    await openProfileTab();
    await press('Войти или зарегистрироваться');
    await submitLogin();
    await screen.findByText(profile.email);
    expect(secure.setItemAsync).toHaveBeenCalledTimes(1);
    expect(JSON.parse(jest.mocked(secure.setItemAsync).mock.calls[0][1])).toEqual(tokens);
});
test('К04 — отказ 401 сохраняет гостевой режим', async () => {
    reply('POST /auth/login', () => ({ status: 401, data: {} }));
    await show(<AuthScreen />);
    await submitLogin();
    await screen.findByText('Неверные данные входа или сессия завершена.');
    expect(screen.getByPlaceholderText('Пароль')).toBeTruthy();
    expect(secure.setItemAsync).not.toHaveBeenCalled();
    expect(useAuthStore.getState().status).toBe('guest');
});
test('К05 — сохранённая активная сессия открывает профиль', async () => {
    jest.mocked(secure.getItemAsync).mockResolvedValue(JSON.stringify(tokens));
    await show(<ProfileScreen />);
    await act(() => useAuthStore.getState().restore());
    await screen.findByText(profile.email);
    expect(requests.map((r) => r.key)).toContain('GET /auth/session');
    expect(screen.queryByText('Войдите в DOTAPT')).toBeNull();
});
test('К06 — отказ проверки и обновления сессии открывает гостевой режим', async () => {
    jest.mocked(secure.getItemAsync).mockResolvedValue(JSON.stringify(tokens));
    for (const key of ['GET /auth/session', 'POST /auth/refresh']) reply(key, () => ({ status: 401, data: {} }));
    await show(<ProfileScreen />);
    await act(() => useAuthStore.getState().restore());
    expect(secure.deleteItemAsync).toHaveBeenCalled();
    expect(useAuthStore.getState().status).toBe('guest');
    expect(screen.getByText('Войдите в DOTAPT')).toBeTruthy();
    expect(screen.queryByText(profile.email)).toBeNull();
});
test('К07 — видны только открытые сведения о пользователе', async () => {
    authenticate();
    data('GET /profile', { ...profile, password_hash: 'hash-marker' });
    await show(<ProfileScreen />);
    await screen.findByText(profile.username);
    expect(screen.getByText(profile.email)).toBeTruthy();
    for (const secret of ['hash-marker', tokens.accessToken, tokens.refreshToken])
        expect(screen.queryByText(secret)).toBeNull();
});
async function editProfile() {
    authenticate();
    await show(<ProfileScreen />);
    await press('Редактировать профиль');
    await input('Имя пользователя', 'Renamed');
    await press('Сохранить');
}
test('К08 — отклонённое имя не появляется как сохранённое', async () => {
    reply('PATCH /profile', () => ({ status: 422, data: {} }));
    await editProfile();
    await screen.findByText('Проверьте введённые данные.');
    expect(screen.getByText(profile.username)).toBeTruthy();
    expect(screen.queryByText('Профиль сохранён.')).toBeNull();
});
test('К24 — подтверждённое имя отображается с прежней почтой', async () => {
    data('PATCH /profile', { ...profile, username: 'Renamed' });
    await editProfile();
    await screen.findByText('Профиль сохранён.');
    expect(screen.getByText('Renamed')).toBeTruthy();
    expect(screen.getByText(profile.email)).toBeTruthy();
    expect(screen.queryByText(profile.username)).toBeNull();
    expect(requests).toContainEqual({ key: 'PATCH /profile', body: { username: 'Renamed' } });
});
test('К19 — вкладки открываются, гостевой профиль предлагает войти', async () => {
    await openProfileTab();
    await fireEvent.press(screen.getByText('Герои'));
    await screen.findByText('Pudge');
    await fireEvent.press(screen.getByText('Подбор'));
    await screen.findByText('Войдите в DOTAPT');
    await act(async () => {
        authenticate();
    });
    await waitFor(() => expect(screen.queryByText('Войдите в DOTAPT')).toBeNull());
    expect(await screen.findByText('Герои противника')).toBeTruthy();
});
