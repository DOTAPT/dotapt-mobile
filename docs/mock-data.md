# Demo-данные и ресурсы

Обновлено: 04.12.2026. По умолчанию приложение получает данные от Render.
Этот документ отделяет оставшиеся ограничения реального API от явно включаемых demo-фикстур.

## В сетевом режиме

Каталог/портреты, профиль, избранное, рекомендации, матчи и патчи приходят из *.http.ts адаптеров.
Главная вычисляет дни после последнего опубликованного патча из /patches; отдельного /home нет.
Даты TI нет: «—» и «Дата турнира не указана» — отсутствие серверных данных, не скрытая заглушка.

Build — история матча, не рекомендованный гайд. При отсутствии win_rate/patch интерфейс не выдумывает их.
Названия предметов и улучшений пока технические, подчёркивания заменяются пробелами.
URL картинок предметов собираются по серверному ID через Valve CDN. order не выдаётся за уровень героя.
Для интерфейса гайда из PNG нужны серверные справочники и расширение DTO; см. [open-questions.md](open-questions.md).
Временная недоступность сервера никогда не включает demo автоматически.

## Явный mock-режим

В .env.local установить EXPO_PUBLIC_USE_MOCK_API=true и полностью перезапустить Metro.
Он нужен для демонстрации без сервера, не для production. Переключение обратно — false и перезапуск.

| Источник в src/modules               | Фикстуры только для mock                                                |
| ------------------------------------ | ----------------------------------------------------------------------- |
| home/api/home.api.ts                 | Счётчики 12/103, патч 7.36c, пример TI 2025 из макета                   |
| heroes/api/heroes.mock.ts            | 18 героев с локальными портретами и примерными ролями                   |
| builds/api/builds.api.ts             | Три сборки на героя; подробный пример навыков/талантов только у Invoker |
| counterpicks/api/counterpicks.api.ts | Фиксированный набор рекомендаций без выбранных противников              |
| auth/api/auth.mock.ts                | Два demo-аккаунта и локальная регистрация                               |
| profile/api/profile.api.ts           | Чтение/изменение username в demo-базе                                   |
| favorites/api/favorites.api.ts       | ID в AsyncStorage отдельно для каждого demo-пользователя                |
| patches/api/patches.api.ts           | Две версии с датами и ссылками                                          |

Demo-вход: player@dotapt.app или DotaPlayer_2025 / Demo123!.
Второй: second@dotapt.app / Demo123!. Эти пароли — публичные фикстуры, не реальные аккаунты Render.
Можно зарегистрировать отдельный demo-аккаунт; успех не выполняет вход автоматически.

EXPO_PUBLIC_MOCK_SCENARIO принимает success, empty, error; задержка операции — 350 мс.
Это не искусственная задержка навигации. Свежий Query-кэш может скрывать новую загрузку;
после смены сценария используйте ручное обновление. Сценарии не выбираются случайно.

Demo-аккаунты и избранное сохраняются в AsyncStorage с отдельными demo-ключами;
пароль хранится как SHA-256 digest для демонстрации. Это не реализация реальной безопасности:
реальные пароли проверяет сервер. Mock-токены узнаваемы по demo- и не отправляются в API.
Не удаляйте реальные аккаунты/HTTP-сессию ради сброса demo. Разделение кэша и сессий — [cache.md](cache.md).

## Графика

- Локальные 18 портретов, 6 предметов и 4 способности загружены из
  https://cdn.cloudflare.steamstatic.com/apps/dota2/images/dota_react/.
  Скрипт воспроизведения — scripts/download-demo-assets.ps1. Эти файлы позволяют открыть demo без сети.
- В HTTP-режиме портреты берутся по URL сервера; expo-image сохраняет изображения в memory-disk.
- src/assets/images/background.png восстановлен через ImageGen по первому присланному скриншоту.
  Это приближение, не оригинальный экспорт дизайнера. Файл сохранён в репозитории и используется Screen.
- Иконки и рамки — SVG в коде; текст, поля, карточки и таблицы — компоненты React Native.
- Использован Inter из исходного шаблона. Точный шрифт, фон и отдельные исходники нужно сверить с дизайнером.
- Время, notch и батарея принадлежат ОС и не нарисованы внутри интерфейса.

### Prompt фонового ресурса

Built-in ImageGen, edit, opaque; reference — первый предоставленный пользователем PNG.

> Edit target: attached DOTAPT mobile screen. Create ONLY its clean background image for use behind real native UI. Faithfully reconstruct the existing design background; do not redesign. Portrait 864x1824 or similar tall aspect. Remove absolutely ALL UI: all text, logo word DOTAPT, subtitle, cards, buttons, separators, bottom navigation, phone status bar/time/notch. Inpaint these areas with the same very dark charcoal blue-black rock/mist texture. Preserve the existing red angular slashed emblem at top right, smoky rock texture at top left, bottom moody mountain valley with dark flags on left and thin red glowing lava/fissure on right at bottom, exactly in the same relative positions and restrained subtle brightness. Entire middle/top must be mostly very dark and empty for legible light text overlay, no new objects. Image fills entire rectangle edge to edge, no device frame, no lettering or numerals anywhere, no borders. Keep background opaque.
