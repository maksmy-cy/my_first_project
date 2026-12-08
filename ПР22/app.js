// app.js — Express API для библиотеки на SQLite + Knex (ПР22)
const express = require('express');
const db = require('./db');
const Book = require('./models/Book');
const Author = require('./models/Author');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// ==================== BOOKS CRUD ====================

// GET /api/books — все книги с пагинацией
app.get('/api/books', async (req, res, next) => {
    try {
        const { page, limit, author_id, category_id } = req.query;
        const result = await Book.findAll({ page, limit, author_id, category_id });
        res.json(result);
    } catch (err) {
        next(err);
    }
});

// GET /api/books/:id — конкретная книга
app.get('/api/books/:id', async (req, res, next) => {
    try {
        const id = parseInt(req.params.id, 10);
        if (Number.isNaN(id)) {
            return res.status(400).json({ error: 'Некорректный ID книги' });
        }

        const book = await Book.findById(id);
        if (!book) {
            return res.status(404).json({ error: 'Книга не найдена' });
        }

        res.json({ data: book });
    } catch (err) {
        next(err);
    }
});

// POST /api/books — создание книги
app.post('/api/books', async (req, res, next) => {
    try {
        const { title, author_id, category_id, isbn, year } = req.body;
        if (!title || !author_id) {
            return res.status(400).json({ error: 'Поля title и author_id обязательны' });
        }

        const created = await Book.create({ title, author_id, category_id, isbn, year });
        res.status(201).json({ message: 'Книга создана', data: created });
    } catch (err) {
        next(err);
    }
});

// PUT /api/books/:id — обновление книги
app.put('/api/books/:id', async (req, res, next) => {
    try {
        const id = parseInt(req.params.id, 10);
        if (Number.isNaN(id)) {
            return res.status(400).json({ error: 'Некорректный ID книги' });
        }

        const updated = await Book.update(id, req.body);
        if (!updated) {
            return res.status(404).json({ error: 'Книга не найдена' });
        }

        res.json({ message: 'Книга обновлена', data: updated });
    } catch (err) {
        next(err);
    }
});

// DELETE /api/books/:id — удаление книги
app.delete('/api/books/:id', async (req, res, next) => {
    try {
        const id = parseInt(req.params.id, 10);
        if (Number.isNaN(id)) {
            return res.status(400).json({ error: 'Некорректный ID книги' });
        }

        const deleted = await Book.delete(id);
        if (!deleted) {
            return res.status(404).json({ error: 'Книга не найдена' });
        }

        res.json({ message: 'Книга удалена', data: deleted });
    } catch (err) {
        next(err);
    }
});

// ==================== AUTHORS CRUD ====================

// GET /api/authors — все авторы
app.get('/api/authors', async (req, res, next) => {
    try {
        const { page, limit } = req.query;
        const result = await Author.findAll({ page, limit });
        res.json(result);
    } catch (err) {
        next(err);
    }
});

// GET /api/authors/:id/books — автор и его книги
app.get('/api/authors/:id/books', async (req, res, next) => {
    try {
        const id = parseInt(req.params.id, 10);
        if (Number.isNaN(id)) {
            return res.status(400).json({ error: 'Некорректный ID автора' });
        }

        const authorWithBooks = await Author.findByIdWithBooks(id);
        if (!authorWithBooks) {
            return res.status(404).json({ error: 'Автор не найден' });
        }

        res.json({ data: authorWithBooks });
    } catch (err) {
        next(err);
    }
});

// POST /api/authors — создание автора
app.post('/api/authors', async (req, res, next) => {
    try {
        const { name, bio } = req.body;
        if (!name) {
            return res.status(400).json({ error: 'Поле name обязательно' });
        }

        const created = await Author.create({ name, bio });
        res.status(201).json({ message: 'Автор создан', data: created });
    } catch (err) {
        next(err);
    }
});

// PUT /api/authors/:id — обновление автора
app.put('/api/authors/:id', async (req, res, next) => {
    try {
        const id = parseInt(req.params.id, 10);
        if (Number.isNaN(id)) {
            return res.status(400).json({ error: 'Некорректный ID автора' });
        }

        const updated = await Author.update(id, req.body);
        if (!updated) {
            return res.status(404).json({ error: 'Автор не найден' });
        }

        res.json({ message: 'Автор обновлен', data: updated });
    } catch (err) {
        next(err);
    }
});

// DELETE /api/authors/:id — удаление автора
app.delete('/api/authors/:id', async (req, res, next) => {
    try {
        const id = parseInt(req.params.id, 10);
        if (Number.isNaN(id)) {
            return res.status(400).json({ error: 'Некорректный ID автора' });
        }

        const deleted = await Author.delete(id);
        if (!deleted) {
            return res.status(404).json({ error: 'Автор не найден' });
        }

        res.json({ message: 'Автор удален', data: deleted });
    } catch (err) {
        next(err);
    }
});

// GET /api/categories — список категорий
app.get('/api/categories', async (req, res, next) => {
    try {
        const categories = await db('categories').select('*').orderBy('id', 'asc');
        res.json({ data: categories });
    } catch (err) {
        next(err);
    }
});

// 404
app.use((req, res) => {
    res.status(404).json({ error: 'Маршрут не найден', path: req.originalUrl });
});

// Централизованная обработка ошибок БД и сервера
app.use((err, req, res, next) => {
    console.error('Ошибка БД/сервера:', err);

    if (err.code === 'SQLITE_CONSTRAINT' || (err.message && err.message.includes('UNIQUE constraint'))) {
        return res.status(409).json({
            error: 'Нарушение ограничения целостности БД (дубликат или неверный внешний ключ)',
            details: err.message
        });
    }

    if (err.message && err.message.includes('FOREIGN KEY constraint')) {
        return res.status(400).json({
            error: 'Указан несуществующий author_id или category_id'
        });
    }

    res.status(500).json({
        error: 'Внутренняя ошибка сервера',
        message: err.message
    });
});

if (require.main === module) {
    app.listen(PORT, () => {
        console.log(`Library API (Knex + SQLite) running on http://localhost:${PORT}`);
    });
}

module.exports = app;
