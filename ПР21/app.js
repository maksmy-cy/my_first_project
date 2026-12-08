// app.js — REST API для управления книгами (ПР21)
const express = require('express');
const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// Логирование запросов
app.use((req, res, next) => {
    const start = Date.now();
    res.on('finish', () => {
        const duration = Date.now() - start;
        console.log(`${new Date().toISOString()} | ${req.method} ${req.originalUrl} -> ${res.statusCode} (${duration}ms)`);
    });
    next();
});

// Начальная структура данных
let books = [
    {
        id: 1,
        title: 'JavaScript для начинающих',
        author: 'Иван Иванов',
        year: 2023,
        isbn: '978-5-00001-001-1',
        genre: 'Программирование',
        available: true,
        createdAt: '2024-01-01T00:00:00.000Z',
        updatedAt: '2024-01-01T00:00:00.000Z'
    },
    {
        id: 2,
        title: 'Мастер и Маргарита',
        author: 'Михаил Булгаков',
        year: 1967,
        isbn: '978-5-00001-002-8',
        genre: 'Классика',
        available: true,
        createdAt: '2024-01-02T00:00:00.000Z',
        updatedAt: '2024-01-02T00:00:00.000Z'
    },
    {
        id: 3,
        title: 'Дюна',
        author: 'Фрэнк Герберт',
        year: 1965,
        isbn: '978-5-00001-003-5',
        genre: 'Фантастика',
        available: false,
        createdAt: '2024-01-03T00:00:00.000Z',
        updatedAt: '2024-01-03T00:00:00.000Z'
    }
];

function parseId(rawId) {
    const id = parseInt(rawId, 10);
    return Number.isNaN(id) || id <= 0 ? null : id;
}

// GET /api/books — все книги с фильтрацией (author, genre, year) и пагинацией (page, limit)
app.get('/api/books', (req, res) => {
    const { author, genre, year, page = '1', limit = '10' } = req.query;

    let filtered = [...books];

    if (author) {
        const needle = author.toLowerCase();
        filtered = filtered.filter((b) => b.author.toLowerCase().includes(needle));
    }

    if (genre) {
        const needle = genre.toLowerCase();
        filtered = filtered.filter((b) => (b.genre || '').toLowerCase().includes(needle));
    }

    if (year) {
        const parsedYear = parseInt(year, 10);
        if (Number.isNaN(parsedYear)) {
            return res.status(400).json({ error: 'Параметр year должен быть числом' });
        }
        filtered = filtered.filter((b) => b.year === parsedYear);
    }

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 10));
    const total = filtered.length;
    const totalPages = Math.ceil(total / limitNum) || 1;
    const offset = (pageNum - 1) * limitNum;
    const paginated = filtered.slice(offset, offset + limitNum);

    res.json({
        data: paginated,
        pagination: {
            total,
            page: pageNum,
            limit: limitNum,
            totalPages
        }
    });
});

// GET /api/books/:id — получить книгу по ID
app.get('/api/books/:id', (req, res) => {
    const id = parseId(req.params.id);
    if (!id) {
        return res.status(400).json({ error: 'Некорректный ID книги' });
    }

    const book = books.find((b) => b.id === id);
    if (!book) {
        return res.status(404).json({ error: 'Книга не найдена' });
    }

    res.json({ data: book });
});

// POST /api/books — создание новой книги
app.post('/api/books', (req, res) => {
    const { title, author, year, isbn, genre = '', available = true } = req.body;

    if (!title || !author) {
        return res.status(400).json({
            error: 'Ошибка валидации',
            message: 'Поля title и author обязательны'
        });
    }

    if (year !== undefined && (typeof year !== 'number' || Number.isNaN(year))) {
        return res.status(400).json({ error: 'Поле year должно быть числом' });
    }

    if (isbn && books.some((b) => b.isbn === isbn)) {
        return res.status(409).json({
            error: 'Конфликт данных',
            message: `Книга с ISBN "${isbn}" уже существует`
        });
    }

    const now = new Date().toISOString();
    const nextId = books.length > 0 ? Math.max(...books.map((b) => b.id)) + 1 : 1;

    const newBook = {
        id: nextId,
        title: String(title).trim(),
        author: String(author).trim(),
        year: year !== undefined ? Number(year) : null,
        isbn: isbn ? String(isbn).trim() : null,
        genre: String(genre).trim(),
        available: Boolean(available),
        createdAt: now,
        updatedAt: now
    };

    books.push(newBook);

    res.status(201).json({
        message: 'Книга успешно создана',
        data: newBook
    });
});

// PUT /api/books/:id — полное обновление книги
app.put('/api/books/:id', (req, res) => {
    const id = parseId(req.params.id);
    if (!id) {
        return res.status(400).json({ error: 'Некорректный ID книги' });
    }

    const index = books.findIndex((b) => b.id === id);
    if (index === -1) {
        return res.status(404).json({ error: 'Книга не найдена' });
    }

    const { title, author, year = null, isbn = null, genre = '', available = true } = req.body;

    if (!title || !author) {
        return res.status(400).json({
            error: 'Для PUT-обновления поля title и author обязательны'
        });
    }

    if (isbn && books.some((b) => b.isbn === isbn && b.id !== id)) {
        return res.status(409).json({
            error: `Книга с ISBN "${isbn}" уже существует`
        });
    }

    const updatedBook = {
        id,
        title: String(title).trim(),
        author: String(author).trim(),
        year: year !== null ? Number(year) : null,
        isbn: isbn !== null ? String(isbn).trim() : null,
        genre: String(genre).trim(),
        available: Boolean(available),
        createdAt: books[index].createdAt,
        updatedAt: new Date().toISOString()
    };

    books[index] = updatedBook;

    res.json({
        message: 'Книга полностью обновлена',
        data: updatedBook
    });
});

// PATCH /api/books/:id — частичное обновление книги
app.patch('/api/books/:id', (req, res) => {
    const id = parseId(req.params.id);
    if (!id) {
        return res.status(400).json({ error: 'Некорректный ID книги' });
    }

    const index = books.findIndex((b) => b.id === id);
    if (index === -1) {
        return res.status(404).json({ error: 'Книга не найдена' });
    }

    const { title, author, year, isbn, genre, available } = req.body;

    if (isbn && books.some((b) => b.isbn === isbn && b.id !== id)) {
        return res.status(409).json({
            error: `Книга с ISBN "${isbn}" уже существует`
        });
    }

    const current = books[index];
    books[index] = {
        ...current,
        ...(title !== undefined && { title: String(title).trim() }),
        ...(author !== undefined && { author: String(author).trim() }),
        ...(year !== undefined && { year: Number(year) }),
        ...(isbn !== undefined && { isbn: String(isbn).trim() }),
        ...(genre !== undefined && { genre: String(genre).trim() }),
        ...(available !== undefined && { available: Boolean(available) }),
        updatedAt: new Date().toISOString()
    };

    res.json({
        message: 'Книга частично обновлена',
        data: books[index]
    });
});

// DELETE /api/books/:id — удаление книги
app.delete('/api/books/:id', (req, res) => {
    const id = parseId(req.params.id);
    if (!id) {
        return res.status(400).json({ error: 'Некорректный ID книги' });
    }

    const index = books.findIndex((b) => b.id === id);
    if (index === -1) {
        return res.status(404).json({ error: 'Книга не найдена' });
    }

    const deletedBook = books.splice(index, 1)[0];

    res.json({
        message: 'Книга успешно удалена',
        data: deletedBook
    });
});

// 404 для неизвестных маршрутов
app.use((req, res) => {
    res.status(404).json({
        error: 'Маршрут не найден',
        path: req.originalUrl
    });
});

// Централизованный обработчик ошибок (400 / 500)
app.use((err, req, res, next) => {
    console.error('Ошибка сервера:', err);
    if (err.type === 'entity.parse.failed') {
        return res.status(400).json({ error: 'Некорректный JSON в теле запроса' });
    }
    res.status(500).json({
        error: 'Внутренняя ошибка сервера',
        message: err.message
    });
});

if (require.main === module) {
    app.listen(PORT, () => {
        console.log(`REST API server running on http://localhost:${PORT}`);
    });
}

module.exports = app;
