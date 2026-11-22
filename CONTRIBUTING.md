# Регламент командной разработки (SafeTrade Team Agreement)

## 🌿 Модель ветвления (GitHub Flow)
Ветка `main` содержит только стабильный, протестированный код, который не стыдно показать преподавателю. Прямые коммиты в `main` **строго запрещены**.

### Именование веток:
- `feature/<название-задачи>` — разработка нового функционала (например: `feature/auth-sms-otp`)
- `fix/<описание-бага>` — исправление ошибок (например: `fix/deal-price-calc`)
- `docs/<название>` — обновление документации

### Порядок работы над задачей:
1. Зайти в карточку задачи на доске GitHub Projects, перевести в статус `In Progress`.
2. Создать ветку от актуального `main`:
   ```bash
   git checkout main
   git pull origin main
   git checkout -b feature/ваша-задача
   ```
3. Делать осмысленные коммиты по стандарту Conventional Commits:
   - `feat(deal): add deal model and schema`
   - `fix(auth): fix token expiration calculation`
   - `docs(readme): update sprint 0 instructions`
4. Отправить ветку в GitHub:
   ```bash
   git push origin feature/ваша-задача
   ```
5. Открыть **Pull Request** в ветку `main`, привязать задачу (`Closes #123`) и запросить ревью у напарника или тимлида.
6. После получения одобрения (Approve) тимлид или автор делает `Squash and merge`.
