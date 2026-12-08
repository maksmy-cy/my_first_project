// models/User.js — модель пользователя с хешированием паролей через bcryptjs
const bcrypt = require('bcryptjs');
const db = require('../db');

const SALT_ROUNDS = 10;

const User = {
    /**
     * Создание нового пользователя (с хешированием пароля)
     */
    async create({ email, password, role = 'user' }) {
        const normalizedEmail = String(email).trim().toLowerCase();
        const password_hash = await bcrypt.hash(password, SALT_ROUNDS);
        const now = new Date().toISOString();

        const [id] = await db('users').insert({
            email: normalizedEmail,
            password_hash,
            role,
            created_at: now,
            updated_at: now
        });

        return this.findById(id);
    },

    /**
     * Поиск пользователя по email (включая password_hash для проверки логина)
     */
    async findByEmail(email) {
        return db('users')
            .where({ email: String(email).trim().toLowerCase() })
            .first();
    },

    /**
     * Поиск пользователя по ID (без password_hash)
     */
    async findById(id) {
        return db('users')
            .select('id', 'email', 'role', 'created_at', 'updated_at')
            .where({ id })
            .first();
    },

    /**
     * Получить список всех пользователей (без паролей)
     */
    async findAll() {
        return db('users')
            .select('id', 'email', 'role', 'created_at', 'updated_at')
            .orderBy('id', 'asc');
    },

    /**
     * Проверка пароля
     */
    async verifyPassword(plainPassword, passwordHash) {
        return bcrypt.compare(plainPassword, passwordHash);
    },

    /**
     * Обновление данных пользователя
     */
    async update(id, { email, password, role }) {
        const payload = { updated_at: new Date().toISOString() };

        if (email !== undefined) {
            payload.email = String(email).trim().toLowerCase();
        }
        if (password !== undefined) {
            payload.password_hash = await bcrypt.hash(password, SALT_ROUNDS);
        }
        if (role !== undefined) {
            payload.role = role;
        }

        const affected = await db('users').where({ id }).update(payload);
        if (!affected) return null;
        return this.findById(id);
    }
};

module.exports = User;
