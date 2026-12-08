// backend/server.js — Express API с CORS и полным CRUD (ПР24)
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const ItemModel = require('./models/Item');

const app = express();
const PORT = process.env.PORT || 5000;
const CORS_ORIGIN = process.env.CORS_ORIGIN || 'http://localhost:3000';

app.use(cors({
    origin: CORS_ORIGIN,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json());

// Логирование запросов
app.use((req, res, next) => {
    console.log(`${new Date().toISOString()} | ${req.method} ${req.originalUrl}`);
    next();
});

// Проверка работоспособности
app.get('/api/health', (req, res) => {
    res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// GET /api/items — получить список задач
app.get('/api/items', (req, res) => {
    const items = ItemModel.findAll();
    res.json({ data: items, total: items.length });
});

// GET /api/items/:id — получить задачу по ID
app.get('/api/items/:id', (req, res) => {
    const id = parseInt(req.params.id, 10);
    if (Number.isNaN(id)) {
        return res.status(400).json({ error: 'Некорректный ID' });
    }
    const item = ItemModel.findById(id);
    if (!item) {
        return res.status(404).json({ error: 'Задача не найдена' });
    }
    res.json({ data: item });
});

// POST /api/items — создать задачу
app.post('/api/items', (req, res) => {
    const { title, description, completed } = req.body;
    if (!title || String(title).trim().length < 2) {
        return res.status(400).json({ error: 'Название задачи обязательно (минимум 2 символа)' });
    }

    const created = ItemModel.create({ title, description, completed });
    res.status(201).json({ message: 'Задача создана', data: created });
});

// PUT /api/items/:id — обновить задачу
app.put('/api/items/:id', (req, res) => {
    const id = parseInt(req.params.id, 10);
    if (Number.isNaN(id)) {
        return res.status(400).json({ error: 'Некорректный ID' });
    }

    const { title, description, completed } = req.body;
    if (title !== undefined && String(title).trim().length < 2) {
        return res.status(400).json({ error: 'Название задачи должно содержать минимум 2 символа' });
    }

    const updated = ItemModel.update(id, { title, description, completed });
    if (!updated) {
        return res.status(404).json({ error: 'Задача не найдена' });
    }

    res.json({ message: 'Задача обновлена', data: updated });
});

// PATCH /api/items/:id — частичное обновление задачи
app.patch('/api/items/:id', (req, res) => {
    const id = parseInt(req.params.id, 10);
    if (Number.isNaN(id)) {
        return res.status(400).json({ error: 'Некорректный ID' });
    }

    const updated = ItemModel.update(id, req.body);
    if (!updated) {
        return res.status(404).json({ error: 'Задача не найдена' });
    }

    res.json({ message: 'Задача обновлена', data: updated });
});

// DELETE /api/items/:id — удалить задачу
app.delete('/api/items/:id', (req, res) => {
    const id = parseInt(req.params.id, 10);
    if (Number.isNaN(id)) {
        return res.status(400).json({ error: 'Некорректный ID' });
    }

    const deleted = ItemModel.delete(id);
    if (!deleted) {
        return res.status(404).json({ error: 'Задача не найдена' });
    }

    res.json({ message: 'Задача удалена', data: deleted });
});

// 404
app.use((req, res) => {
    res.status(404).json({ error: 'Маршрут не найден' });
});

// Обработка ошибок
app.use((err, req, res, next) => {
    console.error('Ошибка сервера:', err);
    res.status(500).json({ error: 'Внутренняя ошибка сервера', message: err.message });
});

if (require.main === module) {
    app.listen(PORT, () => {
        console.log(`PR24 Backend API running on http://localhost:${PORT}`);
    });
}

module.exports = app;
