# Практическая работа №25: «Деплой приложения»

Production-конфигурация и инструкции по деплою full-stack приложения (**React** + **Express.js** + **Knex / PostgreSQL**).

## Структура проекта

* `backend/` — Express API с `helmet`, production `CORS`, `knexfile.js` (SQLite для dev / PostgreSQL для prod), `Procfile` (Heroku/Railway) и `render.yaml` (Render).
* `frontend/` — React SPA с production-сборкой (`GENERATE_SOURCEMAP=false`), `vercel.json` (Vercel) и `netlify.toml` (Netlify).

## Переменные окружения

### Backend (`backend/.env.example`)
```env
NODE_ENV=production
PORT=5000
DATABASE_URL=postgres://user:password@host:5432/dbname
JWT_SECRET=your_production_jwt_secret
CORS_ORIGIN=https://your-app.vercel.app
```

### Frontend (`frontend/.env.production.example`)
```env
REACT_APP_API_URL=https://your-api.railway.app
GENERATE_SOURCEMAP=false
```

## Пошаговый деплой

### 1. Деплой бэкенда (Render / Railway / Heroku)
1. Подключите GitHub-репозиторий и укажите корневую директорию `ПР25/backend`.
2. Создайте управляемую базу данных **PostgreSQL** и скопируйте её `DATABASE_URL`.
3. Задайте переменные окружения: `NODE_ENV=production`, `DATABASE_URL`, `JWT_SECRET`, `CORS_ORIGIN`.
4. Команда сборки: `npm install && npm run migrate`, команда запуска: `npm start`.
5. Проверьте работоспособность по адресу `GET <BACKEND_URL>/health`.

### 2. Деплой фронтенда (Vercel / Netlify)
1. Импортируйте репозиторий и укажите корневую директорию `ПР25/frontend`.
2. Задайте переменную окружения `REACT_APP_API_URL=<BACKEND_URL>`.
3. Файлы `vercel.json` и `netlify.toml` автоматически настроят SPA-редиректы на `index.html` и кэширование статики.
4. После публикации обновите `CORS_ORIGIN` на бэкенде, указав итоговый домен фронтенда.

## Ссылки на задеплоенные приложения
* **Frontend URL:** `https://your-app.vercel.app` *(подставьте после публикации на Vercel/Netlify)*
* **Backend URL:** `https://your-api.railway.app` *(подставьте после публикации на Railway/Render)*

## Типичные проблемы при деплое и их решения
* **CORS-ошибка в браузере:** убедитесь, что в `CORS_ORIGIN` на бэкенде указан точный HTTPS-домен фронтенда без завершающего слэша `/`.
* **404 при обновлении страницы SPA:** добавлены rewrites/redirects в `vercel.json` и `netlify.toml`.
* **Ошибка SSL при подключении к PostgreSQL:** в `knexfile.js` включён `ssl: { rejectUnauthorized: false }`.
