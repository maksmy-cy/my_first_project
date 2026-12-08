// routes/protected.js — защищённые маршруты с проверкой JWT и ролей
const express = require('express');
const User = require('../models/User');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');

const router = express.Router();

// GET /api/protected — доступен любому аутентифицированному пользователю
router.get('/protected', authenticateToken, (req, res) => {
    res.json({
        message: 'Доступ к защищённому ресурсу разрешён',
        user: req.user
    });
});

// GET /api/user/profile — доступен ролям user и admin
router.get('/user/profile', authenticateToken, authorizeRoles('user', 'admin'), async (req, res, next) => {
    try {
        const user = await User.findById(req.user.userId);
        res.json({
            message: 'Профиль пользователя',
            profile: user
        });
    } catch (err) {
        next(err);
    }
});

// PUT /api/user/profile — обновление собственного профиля
router.put('/user/profile', authenticateToken, async (req, res, next) => {
    try {
        const { email, password } = req.body;
        const updated = await User.update(req.user.userId, { email, password });
        if (!updated) {
            return res.status(404).json({ error: 'Пользователь не найден' });
        }
        res.json({ message: 'Профиль обновлён', profile: updated });
    } catch (err) {
        next(err);
    }
});

// GET /api/admin/dashboard — доступен только роли admin
router.get('/admin/dashboard', authenticateToken, authorizeRoles('admin'), (req, res) => {
    res.json({
        message: 'Добро пожаловать в панель администратора',
        admin: req.user,
        stats: {
            timestamp: new Date().toISOString()
        }
    });
});

// GET /api/admin/users — список всех пользователей (только admin)
router.get('/admin/users', authenticateToken, authorizeRoles('admin'), async (req, res, next) => {
    try {
        const users = await User.findAll();
        res.json({ total: users.length, data: users });
    } catch (err) {
        next(err);
    }
});

module.exports = router;
