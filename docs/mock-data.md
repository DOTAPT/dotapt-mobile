# Временные данные и ресурсы

Обновлено: 01.12.2026. Все предметные данные сейчас демонстрационные. Клиент не обращается к игровому API напрямую.
Согласованные контракты и данные позже предоставит бэкенд.

## Где заменить данные

| Источник                                       | Сейчас                                                                   | Что требуется от бэкенда                                                 |
| ---------------------------------------------- | ------------------------------------------------------------------------ | ------------------------------------------------------------------------ |
| `modules/home/api/home.api.ts`                 | Фиксированные 12 дней, 7.36c, 103 дня, TI 2025 из макета                 | Источник дат, глобальный патч, часовой пояс и сведения TI                |
| `modules/heroes/api/heroes.mock.ts`            | Набор из 18 героев с локальными изображениями и примерными ролями        | Полный каталог, портреты, атрибуты, роли и стабильные ID                 |
| `modules/builds/api/builds.api.ts`             | Три demo-сборки, предметы; пример прокачки и талантов только для Invoker | Настоящие сборки, патчи, уровни, тексты и графика; полнота/nullable-поля |
| `modules/counterpicks/api/counterpicks.api.ts` | Фиксированный набор рекомендаций без выбранных противников               | Серверный алгоритм, статистика, выборка и подтверждённые метаданные      |
| `modules/auth/api/auth.mock.ts`                | Два demo-аккаунта и локальная регистрация                                | Реальная регистрация/login, серверная валидация и выдача токенов         |
| `modules/profile/api/profile.api.ts`           | Профиль из mock-базы; изменение username                                 | Получение/обновление профиля владельца                                   |
| `modules/favorites/api/favorites.api.ts`       | ID в отдельном AsyncStorage-ключе каждого demo-аккаунта                  | Серверные операции избранного и сведения при недоступном герое           |
| `modules/patches/api/patches.api.ts`           | Две версии и ссылки на официальный сайт Dota 2                           | Полный список, даты и проверенные details URL                            |

Названия/статистика/сборки не являются игровыми рекомендациями текущего патча.
Для героев без подтверждённых способностей и талантов интерфейс показывает отсутствие данных.
Счётчики главной намеренно повторяют пример макета и помечены как demo, а не рассчитываются от настоящей даты.

## Mock-операции и ошибки

`.env.example` содержит `EXPO_PUBLIC_USE_MOCK_API=true` и `EXPO_PUBLIC_MOCK_SCENARIO=success`.
Сценарии: `success`, `empty`, `error`. После изменения Expo env перезапустить Metro; свежий кэш может скрыть
новую загрузку до истечения staleTime — для проверки использовать refresh или очистить demo-кэш.
Задержка каждой операции — 350 мс. Это задержка API, а не искусственная задержка навигации.

При `EXPO_PUBLIC_USE_MOCK_API=false` отсутствие URL либо неподключённый адаптер выдаёт явную ошибку;
mock-ответы в HTTP-режим не подмешиваются. Axios-клиент подготовлен, endpoints намеренно не активированы.

Demo login: `player@dotapt.app` или `DotaPlayer_2025`, пароль `Demo123!`.
Второй: `second@dotapt.app` / `Demo123!`. Регистрация создаёт аккаунт без входа и возвращает ту же форму в login.
Правило пароля минимум 6 символов и ограничения username/email предварительные, согласовать с сервером.

Mock-аккаунты сохраняют только digest демонстрационного пароля (Expo Crypto SHA-256), а не исходный пароль.
Это способ не записывать demo-пароль в открытом виде; реальная аутентификация и защита паролей выполняются сервером.
Mock-токены узнаваемы по `demo-` и не являются JWT. Они не предназначены для реального API.
При необходимости сброса demo-данных очистить данные приложения на устройстве разработчика; не трогать реальные аккаунты.

## Ресурсы оформления

- 18 портретов, 6 предметов и 4 способности загружены с CDN Valve:
  `https://cdn.cloudflare.steamstatic.com/apps/dota2/images/dota_react/`.
  Воспроизводимая загрузка — `scripts/download-demo-assets.ps1`. Изображения включены в приложение для demo без сети.
- `src/assets/images/background.png` восстановлен built-in ImageGen по первому присланному скриншоту;
  это приближение фона, не оригинальный экспорт дизайнера. Сохранён внутри репозитория и используется Screen.
- Иконки и рамки — SVG в коде; текст, поля, карточки и таблицы — настоящие native-компоненты, не скриншоты.
- Использован существующий Inter; точный шрифт и отдельные исходники графики уточнить у дизайнера.
- Системное время, notch и батарея из макета не нарисованы: ими управляет ОС.

### Prompt фонового ресурса

Built-in ImageGen, edit, opaque; reference — первый предоставленный пользователем PNG.

> Edit target: attached DOTAPT mobile screen. Create ONLY its clean background image for use behind real native UI. Faithfully reconstruct the existing design background; do not redesign. Portrait 864x1824 or similar tall aspect. Remove absolutely ALL UI: all text, logo word DOTAPT, subtitle, cards, buttons, separators, bottom navigation, phone status bar/time/notch. Inpaint these areas with the same very dark charcoal blue-black rock/mist texture. Preserve the existing red angular slashed emblem at top right, smoky rock texture at top left, bottom moody mountain valley with dark flags on left and thin red glowing lava/fissure on right at bottom, exactly in the same relative positions and restrained subtle brightness. Entire middle/top must be mostly very dark and empty for legible light text overlay, no new objects. Image fills entire rectangle edge to edge, no device frame, no lettering or numerals anywhere, no borders. Keep background opaque.
