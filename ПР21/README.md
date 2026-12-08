# Практическая работа №21: «Создание REST API: основные методы»

## Запуск
```bash
npm install
npm start
```
Сервер запускается на `http://localhost:3000`.

## Endpoints

| Метод | URL | Описание |
|---|---|---|
| `GET` | `/api/books` | Получить список книг (фильтры: `author`, `genre`, `year`; пагинация: `page`, `limit`) |
| `GET` | `/api/books/:id` | Получить книгу по ID |
| `POST` | `/api/books` | Создать книгу (валидация `title`, `author`, уникальность `isbn`) |
| `PUT` | `/api/books/:id` | Полное обновление книги |
| `PATCH` | `/api/books/:id` | Частичное обновление книги |
| `DELETE` | `/api/books/:id` | Удалить книгу и вернуть её данные |
