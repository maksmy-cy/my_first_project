# Практическая работа №23: «Аутентификация и авторизация»

Система аутентификации и ролевой авторизации (RBAC) на **Express + JWT + bcryptjs + Knex + SQLite3**.

## Настройка и запуск

```bash
npm install
cp .env.example .env
npm run migrate
npm start
```

## API Endpoints

### Публичные
* `POST /api/auth/register` — регистрация `{ email, password, role }`
* `POST /api/auth/login` — вход `{ email, password }` → возвращает `token` (JWT)

### Защищённые (требуют заголовок `Authorization: Bearer <token>`)
* `GET /api/auth/me` — текущий пользователь
* `GET /api/protected` — общий защищённый маршрут
* `GET /api/user/profile` — профиль (`user`, `admin`)
* `PUT /api/user/profile` — обновление своего профиля
* `GET /api/admin/dashboard` — панель администратора (только `admin`)
* `GET /api/admin/users` — список всех пользователей (только `admin`)
