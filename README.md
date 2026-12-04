# DOTAPT Mobile

Мобильный справочник Dota 2 на React Native и Expo SDK 58. Восемь основных экранов,
реальный API Render, TanStack Query для серверного кэша и Zustand для клиентского состояния.
Пользователь подтвердил успешный запуск после исправления сетевого доступа Expo CLI.

## Начать на другом компьютере

Получите ветку с актуальными изменениями (этап интеграции — feature/backend-integration), затем:

```powershell
npm ci
Copy-Item .env.example .env.local
npm run start
```

Копировать .env.example нужно только при отсутствии своего .env.local. По умолчанию включён реальный API.
В браузере нажмите W в Metro. На телефоне сканируйте новый QR; компьютер и телефон должны видеть друг друга по LAN.
После изменения env/metro.config.js полностью остановите Metro и выполните npm run start:clear.

На физическом iPhone Expo Go требует одинаковый Expo-аккаунт на телефоне и в CLI.
Вход Expo не связан с регистрацией пользователя DOTAPT внутри приложения.
Это [требование Expo Go](https://docs.expo.dev/troubleshooting/expo-go-sign-in-required/),
не функция приложения. Принудительный --offline для этого сценария не используется.

Полная инструкция по Expo-авторизации, настройке прокси и диагностике — [docs/setup.md](docs/setup.md).
.env.local, адреса LAN и настройки прокси не переносятся через Git: их настраивают на каждом компьютере.

## Текущее поведение

Base URL: https://dotapt-backend.onrender.com/api. EXPO_PUBLIC_USE_MOCK_API=false включает сервер.
Для разработки web/Expo Go используют API-прокси Metro, release обращается к серверу напрямую.
У release web серверу потребуется CORS. Ошибки не переключают интерфейс на demo-данные.

Внутри DOTAPT создайте серверный аккаунт или войдите в существующий. Demo-аккаунты доступны только
при явном EXPO_PUBLIC_USE_MOCK_API=true; подробнее — [mock-data.md](docs/mock-data.md).
Дата TI сервером пока не предоставляется, сборки показывают историю конкретного матча.

## Проверки исходников

```powershell
npm run type-check
npm run lint
npm run format:check
```

Экспорт Expo проверяет JS/Hermes и ресурсы, а не сборку APK/IPA или полный прогон на устройстве.
Результаты и оставшиеся ограничения — в [status.md](docs/status.md).

## Документация

- [Настройка и перенос](docs/setup.md)
- [Статус](docs/status.md) и [roadmap](docs/roadmap.md)
- [Архитектура и продолжение работы](docs/implementation-plan.md)
- [Экраны и сценарии](docs/screens.md)
- [API-контракты](docs/api-contracts.md) и [интеграция](docs/backend-integration.md)
- [Кэш и состояние](docs/cache.md)
- [Demo-данные и ресурсы](docs/mock-data.md)
- [Открытые вопросы](docs/open-questions.md)

Правила для следующего разработчика/агента: [AGENTS.md](AGENTS.md).
