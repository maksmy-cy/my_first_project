// backend/app.js — production-ready Express сервер (ПР25)
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const db = require('./db');

const app = express();
const PORT = process.env.PORT || 5000;
const IS_PROD = process.env.NODE_ENV === 'production';

// Безопасные HTTP-заголовки
app.use(helmet());

// Настройка CORS для production доменов из переменной окружения CORS_ORIGIN
const allowedOrigins = (process.env.CORS_ORIGIN || 'http://localhost:3000')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

app.use(cors({
    origin: (origin, callback) => {
        if (!origin || allowedOrigins.includes(origin) || allowedOrigins.includes('*')) {
            return callback(null, true);
        }
        return callback(new Error(`CORS policy: origin ${origin} is not allowed`));
    },
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    credentials: true
}));

app.use(express.json({ limit: '1mb' }));

// Health check для облачных платформ (Railway / Render / Heroku)
app.get('/health', async (req, res) => {
    try {
        await db.raw('SELECT 1');
        res.json({
            status: 'healthy',
            environment: process.env.NODE_ENV || 'development',
            uptime: Math.round(process.uptime()),
            timestamp: new Date().toISOString()
        });
    } catch (err) {
        res.status(503).json({ status: 'unhealthy', error: 'Database unavailable' });
    }
});

// CRUD API /api/items
app.get('/api/items', async (req, res, next) => {
    try {
        const items = await db('items').select('*').orderBy('id', 'asc');
        res.json({ data: items, total: items.length });
    } catch (err) {
        next(err);
    }
});

app.post('/api/items', async (req, res, next) => {
    try {
        const { title, description = '', completed = false } = req.body;
        if (!title || String(title).trim().length < 2) {
            return res.status(400).json({ error: 'Поле title обязательно (минимум 2 символа)' });
        }
        const [inserted] = await db('items')
            .insert({
                title: String(title).trim(),
                description: String(description).trim(),
                completed: Boolean(completed)
            })
            .returning('*');

        const item = typeof inserted === 'object'
            ? inserted
            : await db('items').where({ id: inserted }).first();

        res.status(201).json({ message: 'Элемент создан', data: item });
    } catch (err) {
        next(err);
    }
});

app.put('/api/items/:id', async (req, res, next) => {
    try {
        const id = parseInt(req.params.id, 10);
        if (Number.isNaN(id)) return res.status(400).json({ error: 'Некорректный ID' });

        const { title, description, completed } = req.body;
        const affected = await db('items').where({ id }).update({
            ...(title !== undefined && { title: String(title).trim() }),
            ...(description !== undefined && { description: String(description).trim() }),
            ...(completed !== undefined && { completed: Boolean(completed) })
        });
        if (!affected) return res.status(404).json({ error: 'Элемент не найден' });

        const updated = await db('items').where({ id }).first();
        res.json({ message: 'Элемент обновлён', data: updated });
    } catch (err) {
        next(err);
    }
});

app.delete('/api/items/:id', async (req, res, next) => {
    try {
        const id = parseInt(req.params.id, 10);
        if (Number.isNaN(id)) return res.status(400).json({ error: 'Некорректный ID' });

        const existing = await db('items').where({ id }).first();
        if (!existing) return res.status(404).json({ error: 'Элемент не найден' });

        await db('items').where({ id }).del();
        res.json({ message: 'Элемент удалён', data: existing });
    } catch (err) {
        next(err);
    }
});

app.use((req, res) => {
    res.status(404).json({ error: 'Маршрут не найден' });
});

// Production-безопасная обработка ошибок (без утечки stack trace)
app.use((err, req, res, next) => {
    console.error(`[${new Date().toISOString()}] ERROR:`, err);
    res.status(err.status || 500).json({
        error: IS_PROD ? 'Внутренняя ошибка сервера' : err.message
    });
});

if (require.main === module) {
    app.listen(PORT, () => {
        console.log(`Server listening on port ${PORT} (${process.env.NODE_ENV || 'development'})`);
    });
}

module.exports = app;
