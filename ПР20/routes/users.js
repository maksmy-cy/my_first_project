// routes/users.js — роутер пользователей
const express = require('express');
const router = express.Router();

// Временное хранилище данных
let users = [
    { id: 1, name: 'Иван Иванов', email: 'ivan@example.com', role: 'user' },
    { id: 2, name: 'Петр Петров', email: 'petr@example.com', role: 'admin' },
    { id: 3, name: 'Мария Сидорова', email: 'maria@example.com', role: 'user' }
];

// Middleware для проверки ID пользователя
router.param('id', (req, res, next, id) => {
    const userId = parseInt(id, 10);
    if (isNaN(userId)) {
        return res.status(400).json({ error: 'Неверный формат ID' });
    }
    req.userId = userId;
    next();
});

// GET /api/users — получить всех пользователей (с фильтрацией)
router.get('/', (req, res) => {
    const { role, search } = req.query;
    let filteredUsers = users;

    if (role) {
        filteredUsers = filteredUsers.filter((user) => user.role === role);
    }

    if (search) {
        filteredUsers = filteredUsers.filter((user) =>
            user.name.toLowerCase().includes(search.toLowerCase())
        );
    }

    res.json({
        data: filteredUsers,
        total: filteredUsers.length
    });
});

// GET /api/users/:id — получить пользователя по ID
router.get('/:id', (req, res) => {
    const user = users.find((u) => u.id === req.userId);
    if (!user) {
        return res.status(404).json({ error: 'Пользователь не найден' });
    }
    res.json({ data: user });
});

// POST /api/users — создать нового пользователя
router.post('/', (req, res) => {
    const { name, email, role = 'user' } = req.body;

    if (!name || !email) {
        return res.status(400).json({
            error: 'Поля name и email обязательны'
        });
    }

    if (users.some((u) => u.email === email)) {
        return res.status(409).json({
            error: 'Пользователь с таким email уже существует'
        });
    }

    const nextId = users.length > 0 ? Math.max(...users.map((u) => u.id)) + 1 : 1;
    const newUser = {
        id: nextId,
        name,
        email,
        role,
        createdAt: new Date().toISOString()
    };

    users.push(newUser);

    res.status(201).json({
        message: 'Пользователь создан',
        data: newUser
    });
});

// PUT /api/users/:id — обновить пользователя
router.put('/:id', (req, res) => {
    const userIndex = users.findIndex((u) => u.id === req.userId);
    if (userIndex === -1) {
        return res.status(404).json({ error: 'Пользователь не найден' });
    }

    const { name, email, role } = req.body;

    if (email && users.some((u) => u.email === email && u.id !== req.userId)) {
        return res.status(409).json({
            error: 'Пользователь с таким email уже существует'
        });
    }

    if (name) users[userIndex].name = name;
    if (email) users[userIndex].email = email;
    if (role) users[userIndex].role = role;
    users[userIndex].updatedAt = new Date().toISOString();

    res.json({
        message: 'Пользователь обновлен',
        data: users[userIndex]
    });
});

// DELETE /api/users/:id — удалить пользователя
router.delete('/:id', (req, res) => {
    const userIndex = users.findIndex((u) => u.id === req.userId);
    if (userIndex === -1) {
        return res.status(404).json({ error: 'Пользователь не найден' });
    }

    const deletedUser = users.splice(userIndex, 1)[0];

    res.json({
        message: 'Пользователь удален',
        data: deletedUser
    });
});

module.exports = router;
