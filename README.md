# DOTAPT Mobile

Мобильный справочник Dota 2 на React Native, Expo SDK 58 и TypeScript.
Сейчас приложение работает с изменяемыми API-заглушками; реальный бэкенд ещё не подключён.

```bash
npm install
npm run start
```

Открыть через совместимый Expo Go. Для браузерной проверки: `npx expo start --web`.
Android — основная платформа; native-проверки на устройстве ещё требуются.

Демо-вход: `player@dotapt.app` / `Demo123!`.
Второй аккаунт: `second@dotapt.app` / `Demo123!`. Можно зарегистрировать отдельный demo-аккаунт.

```bash
npm run type-check
npm run lint
npm run format:check
npm test
```

Настройки описаны в `.env.example`. Mock включён по умолчанию и не требует сервера.
Сценарии `EXPO_PUBLIC_MOCK_SCENARIO`: `success`, `empty`, `error`.
HTTP-режим пока выдаёт явную ошибку неподключённой операции вместо скрытого возврата demo-данных.

- [Статус и ограничения](docs/status.md)
- [Roadmap](docs/roadmap.md)
- [Карта экранов](docs/screens.md)
- [API и интеграция](docs/api-contracts.md)
- [Временные данные и ресурсы](docs/mock-data.md)
- [Кэш и состояние](docs/cache.md)
- [Открытые вопросы](docs/open-questions.md)

Для экранов используется `screens`. Серверные ответы хранятся в TanStack Query, клиентское состояние — в Zustand.
Публичный кэш сохраняется между запусками; native-сессия — в Secure Store, персональный кэш разделён по аккаунтам.
