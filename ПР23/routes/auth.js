// routes/auth.js — маршруты регистрации и логина
const express = require('express');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { JWT_SECRET, authenticateToken } = require('../middleware/auth');

const router = express.Router();
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '1h';
const ALLOWED_ROLES = ['user', 'admin'];

// POST /api/auth/register — регистрация нового пользователя
router.post('/register', async (req, res, next) => {
    try {
        const { email, password, role = 'user' } = req.body;

        if (!email || !password) {
            return res.status(400).json({ error: 'Поля email и password обязательны' });
        }

        if (String(password).length < 6) {
            return res.status(400).json({ error: 'Пароль должен содержать минимум 6 символов' });
        }

        if (!ALLOWED_ROLES.includes(role)) {
            return res.status(400).json({ error: `Допустимые роли: ${ALLOWED_ROLES.join(', ')}` });
        }

        const existing = await User.findByEmail(email);
        if (existing) {
            return res.status(409).json({ error: 'Пользователь с таким email уже зарегистрирован' });
        }

        const user = await User.create({ email, password, role });

        const token = jwt.sign(
            { userId: user.id, email: user.email, role: user.role },
            JWT_SECRET,
            { expiresIn: JWT_EXPIRES_IN }
        );

        res.status(201).json({
            message: 'Пользователь успешно зарегистрирован',
            user,
            token
        });
    } catch (err) {
        next(err);
    }
});

// POST /api/auth/login — вход в систему (выдача JWT)
router.post('/login', async (req, res, next) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ error: 'Поля email и password обязательны' });
        }

        const user = await User.findByEmail(email);
        if (!user) {
            return res.status(401).json({ error: 'Неверный email или пароль' });
        }

        const isValid = await User.verifyPassword(password, user.password_hash);
        if (!isValid) {
            return res.status(401).json({ error: 'Неверный email или пароль' });
        }

        const token = jwt.sign(
            { userId: user.id, email: user.email, role: user.role },
            JWT_SECRET,
            { expiresIn: JWT_EXPIRES_IN }
        );

        res.json({
            message: 'Вход выполнен успешно',
            user: {
                id: user.id,
                email: user.email,
                role: user.role,
                created_at: user.created_at
            },
            token
        });
    } catch (err) {
        next(err);
    }
});

// GET /api/auth/me — данные текущего пользователя по токену
router.get('/me', authenticateToken, async (req, res, next) => {
    try {
        const user = await User.findById(req.user.userId);
        if (!user) {
            return res.status(404).json({ error: 'Пользователь не найден' });
        }
        res.json({ user });
    } catch (err) {
        next(err);
    }
});

module.exports = router;
