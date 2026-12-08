// app.js — Express-сервер с JWT-аутентификацией и RBAC (ПР23)
require('dotenv').config();
const express = require('express');
const authRoutes = require('./routes/auth');
const protectedRoutes = require('./routes/protected');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// Маршруты аутентификации
app.use('/api/auth', authRoutes);

// Защищённые маршруты
app.use('/api', protectedRoutes);

// 404
app.use((req, res) => {
    res.status(404).json({ error: 'Маршрут не найден', path: req.originalUrl });
});

// Централизованный обработчик ошибок
app.use((err, req, res, next) => {
    console.error('Ошибка сервера:', err);
    if (err.code === 'SQLITE_CONSTRAINT') {
        return res.status(409).json({ error: 'Конфликт уникальных данных (email уже занят)' });
    }
    res.status(500).json({ error: 'Внутренняя ошибка сервера', message: err.message });
});

if (require.main === module) {
    app.listen(PORT, () => {
        console.log(`Auth API running on http://localhost:${PORT}`);
    });
}

module.exports = app;
