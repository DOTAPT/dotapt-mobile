# API DOTAPT

Обновлено: 04.12.2026. Контракт подтверждён опубликованной OpenAPI и кодом работающего бэкенда.
Подробности проверки и расхождения: [backend-integration.md](backend-integration.md).

Base URL: https://dotapt-backend.onrender.com/api. Пути ниже относительно него.
Адаптеры находятся в src/modules/<module>/api/*.http.ts, выбор источника — в *.api.ts.
Страницы используют прежние хуки, Query хранит серверный кэш. Ошибки HTTP не подменяются моками.

| Операция        | Метод и путь                       | Особенности                                                                             |
| --------------- | ---------------------------------- | --------------------------------------------------------------------------------------- |
| register        | POST /auth/register                | username 1–64, email, password от 8 символов и до 72 байт; user_id/message, без токенов |
| login           | POST /auth/login                   | email либо username + password; access_token/refresh_token                              |
| session         | GET /auth/session                  | valid/user_id; идентификатор пользователя получается после login                        |
| refresh         | POST /auth/refresh                 | refresh_token; новый access, прежний refresh сохраняется                                |
| logout          | POST /auth/logout                  | отзыв сессии; локальный выход выполняется и при недоступности сервера                   |
| profile         | GET /profile                       | id/username/email                                                                       |
| rename          | PATCH /profile                     | username; полный профиль                                                                |
| heroes          | GET /heroes                        | heroes: id/name/image_url/attribute/attack_type/roles                                   |
| search          | GET /heroes/search?name=…          | тот же формат каталога                                                                  |
| recommendations | POST /counterpicks/recommendations | enemy_hero_ids, 1–5 различных ID; score и доступные проценты                            |
| builds          | GET /heroes/{hero_id}/builds       | до пяти матчей, ID hero_id:match_id, patch может быть null                              |
| build           | GET /builds/{build_id}             | покупки id/order/time; улучшения id/name/order, без уровней и пар талантов              |
| favorites       | GET /favorites                     | heroes с hero_id/details_available; ID не теряются без метаданных                       |
| add favorite    | PUT /favorites/{hero_id}           | после подтверждения список повторно запрашивается                                       |
| remove favorite | DELETE /favorites/{hero_id}        | 204, затем список повторно запрашивается                                                |
| patches         | GET /patches                       | patches: id/version/release_date/details_url                                            |
| patch           | GET /patches/{patch_id}            | сведения о выбранном патче                                                              |

Публичны каталог, поиск и патчи. Остальные игровые операции и профиль требуют Bearer access.
Auth-вход, регистрация и refresh выполняются отдельным публичным HTTP-клиентом.
Глобальный слой не зависит от Zustand: обработчики обновления/истечения сессии подключаются провайдером.

Нет endpoints деталей героя, главной и TI. Карточка героя собирается из каталога, главная — из патчей.
Дата TI не выдумывается. Нельзя считать order уровнями прокачки; история матча отличается от гайда.
При отсутствии данных — null/пустые состояния, без нулевых фиктивных процентов.

Ошибки: 401 — refresh/повтор или выход, 403 — недостаточно прав, 404 — отсутствие объекта,
409 — конфликт имени/email, 422 — валидация, сеть/таймаут/5xx — ошибка и повтор.
Мутации не повторяются автоматически при сетевой ошибке; после 401 допускается один повтор с новым access.
Токены и пароли не записываются в AsyncStorage, Query persist, .env или журнал.
