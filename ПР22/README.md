# Практическая работа №22: «Работа с базой данных»

REST API для системы библиотеки на **Node.js + Express + Knex.js + SQLite3**.

## Структура базы данных

### Таблица `authors`
| Поле | Тип | Описание |
|---|---|---|
| `id` | INTEGER PK | Первичный ключ |
| `name` | VARCHAR(255) | Имя автора (NOT NULL) |
| `bio` | TEXT | Биография |
| `created_at` | TIMESTAMP | Дата создания |

### Таблица `categories`
| Поле | Тип | Описание |
|---|---|---|
| `id` | INTEGER PK | Первичный ключ |
| `name` | VARCHAR(150) | Название категории (UNIQUE, NOT NULL) |
| `description` | TEXT | Описание категории |

### Таблица `books`
| Поле | Тип | Описание |
|---|---|---|
| `id` | INTEGER PK | Первичный ключ |
| `title` | VARCHAR(255) | Название книги (NOT NULL) |
| `author_id` | INTEGER FK | Ссылка на `authors.id` (ON DELETE CASCADE) |
| `category_id` | INTEGER FK | Ссылка на `categories.id` (ON DELETE SET NULL) |
| `isbn` | VARCHAR(50) | Уникальный ISBN |
| `year` | INTEGER | Год издания |
| `created_at` | TIMESTAMP | Дата создания |
| `updated_at` | TIMESTAMP | Дата обновления |

## Установка, миграции и запуск

```bash
npm install
npm run migrate
npm run seed
npm start
```

## API Endpoints

* `GET /api/books?page=1&limit=10` — список книг с пагинацией
* `GET /api/books/:id` — книга по ID
* `POST /api/books` — создание книги
* `PUT /api/books/:id` — обновление книги
* `DELETE /api/books/:id` — удаление книги
* `GET /api/authors` — список авторов
* `GET /api/authors/:id/books` — автор и все его книги
* `POST /api/authors` — создание автора
* `PUT /api/authors/:id` — обновление автора
* `DELETE /api/authors/:id` — удаление автора
* `GET /api/categories` — список категорий
