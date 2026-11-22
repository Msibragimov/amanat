# Карточки задач Спринта 0 (для копирования в GitHub Issues)

Ниже приведены готовые тексты карточек задач для создания в вашем GitHub репозитории. Создайте 5 Issues и назначьте соответствующих участников команды.

---

### Карточка 1: Для Тимлида (PM)
**Title:** `[PM-01] Инициализация проекта, GitHub Projects и регламент разработки`  
**Labels:** `management`, `sprint-0`  
**Assignee:** Team Lead  

```markdown
## Описание
Настроить инфраструктуру управления проектом в GitHub, зафиксировать правила командной работы и подготовить документацию для Спринта 0.

## Чек-лист:
- [ ] Создать проектную доску в GitHub Projects («SafeTrade Kanban») со статусами: `Todo`, `In Progress`, `In Review`, `Done`.
- [ ] Настроить защиту ветки `main` (Settings -> Branches -> Add branch protection rule: Require a pull request before merging).
- [ ] Оформить файл `docs/project-charter.md` (Устав проекта для преподавателя по PM).
- [ ] Провести кикофф-созвон (15 минут), объяснить команде правила веток из `CONTRIBUTING.md`.
- [ ] Запустить ежедневный асинхронный Standup в Telegram-чате команды.

## Definition of Done:
- Все 5 участников получили доступ к репозиторию и назначены на свои Issues.
- Доска GitHub Projects настроена и заполнена задачами Спринта 0.
```

---

### Карточка 2: Для Backend Lead (Участник 2)
**Title:** `[BE-01] Настройка SQLAlchemy 2.0, Alembic и модели сделки (Deal Model)`  
**Labels:** `backend`, `sprint-0`  
**Assignee:** Backend Lead  

```markdown
## Описание
Спроектировать схему базы данных для сделок, подключить PostgreSQL через SQLAlchemy 2.0 и создать начальную миграцию с помощью Alembic.

## Что изучить перед началом:
- FastAPI Tutorial: Path/Query/Body parameters (https://fastapi.tiangolo.com/tutorial/)
- SQLAlchemy 2.0 ORM Mapped models (https://docs.sqlalchemy.org/en/20/orm/quickstart.html)

## Чек-лист:
- [ ] Настроить асинхронное подключение к PostgreSQL в `backend/app/core/database.py`.
- [ ] Описать Pydantic-схемы `DealCreate` и `DealResponse` в `backend/app/schemas/deal.py`.
- [ ] Описать SQLAlchemy модель `Deal` со статусами: `DRAFT`, `PENDING_PAYMENT`, `IN_ESCROW`, `DELIVERED`, `COMPLETED`, `DISPUTED`.
- [ ] Инициализировать Alembic и накатить первую миграцию на локальную базу в Docker.
- [ ] Реализовать эндпоинты `POST /api/v1/deals` (создание) и `GET /api/v1/deals/{id}`.

## Definition of Done:
- Таблицы созданы в PostgreSQL.
- Эндпоинты протестированы в Swagger UI (`http://localhost:8000/docs`) и возвращают 200/201.
- Создан PR `feature/deal-model` в `main`.
```

---

### Карточка 3: Для Backend Developer (Участник 3)
**Title:** `[BE-02] Модуль аутентификации по номеру телефона (Phone + SMS OTP Mock)`  
**Labels:** `backend`, `security`, `sprint-0`  
**Assignee:** Backend Developer  

```markdown
## Описание
Разработать эндпоинты регистрации и входа по номеру телефона с выдачей JWT-токенов (Access + Refresh).

## Что изучить перед началом:
- FastAPI Security & JWT tokens (https://fastapi.tiangolo.com/tutorial/security/oauth2-jwt/)
- Работа с Redis в Python (сохранение ключа со временем жизни TTL)

## Чек-лист:
- [ ] Создать эндпоинт `POST /api/v1/auth/request-otp`:
  - Принимает номер телефона (+7...).
  - Генерирует случайный 4-значный код.
  - Сохраняет в Redis с TTL = 120 секунд.
  - В лог консоли выводит: `[SMS-MOCK] Код для +7...: XXXX`.
- [ ] Создать эндпоинт `POST /api/v1/auth/verify-otp`:
  - Проверяет код из Redis.
  - Создает пользователя при первом входе.
  - Возвращает Access и Refresh JWT токены.
- [ ] Написать dependency `get_current_user` для защиты закрытых эндпоинтов.

## Definition of Done:
- В Swagger можно получить токен по номеру телефона и коду из консоли.
- Создан PR `feature/auth-sms-otp` в `main`.
```

---

### Карточка 4: Для Frontend Lead (Участник 4)
**Title:** `[FE-01] Инициализация React (Vite+TS), Tailwind CSS и визард создания сделки`  
**Labels:** `frontend`, `sprint-0`  
**Assignee:** Frontend Lead  

```markdown
## Описание
Настроить фронтенд-репозиторий на Vite + React + TypeScript + Tailwind CSS и разработать форму создания безопасной сделки.

## Что изучить перед началом:
- Vite Quickstart (https://vitejs.dev/guide/)
- Tailwind CSS Core Concepts (https://tailwindcss.com/docs/utility-first)

## Чек-лист:
- [ ] Инициализировать React (Vite, TS) в папке `frontend/`.
- [ ] Настроить Tailwind CSS и библиотеку иконок `lucide-react`.
- [ ] Настроить `react-router-dom`: роуты `/`, `/create`, `/deal/:id`.
- [ ] Сверстать форму создания сделки:
  - Название товара/услуги, категория (Аккаунт, Ключ, Фриланс), цена, описание.
- [ ] Сверстать интерактивный таймлайн статусов сделки (Создана -> Оплачена -> Передана -> Завершена).

## Definition of Done:
- `npm run build` проходит без ошибок.
- Форма создания сделки адаптивно открывается на мобильных и десктопах.
- Создан PR `feature/frontend-deal-wizard` в `main`.
```

---

### Карточка 5: Для Frontend Developer (Участник 5)
**Title:** `[FE-02] Компонент Realtime-чата сделки и макет Панели Арбитра`  
**Labels:** `frontend`, `sprint-0`  
**Assignee:** Frontend Developer  

```markdown
## Описание
Разработать интерактивный компонент чата сделки с системными событиями и сверстать страницу панели арбитра для разбора споров.

## Что изучить перед началом:
- React State & Effects (`useState`, `useEffect`)
- WebSockets в браузере (базовые события `onopen`, `onmessage`, `send`)

## Чек-лист:
- [ ] Сверстать компонент `DealChat`:
  - Окно переписки с автопрокруткой вниз.
  - Стилизация сообщений: синие (мои), серые (собеседник), желтые по центру (системные оповещения эскроу).
  - Поле ввода текста + кнопка отправки + кнопка прикрепления файла.
- [ ] Сверстать страницу арбитра `/admin/disputes`:
  - Таблица активных споров с деталями.
  - Кнопки вердикта: «Вернуть покупателю» и «Выплатить продавцу».

## Definition of Done:
- Чат интерактивен (сообщения добавляются в список).
- Панель арбитра готова для демонстрации преподавателю механизма защиты от мошенников.
- Создан PR `feature/chat-and-arbiter-ui` в `main`.
```
