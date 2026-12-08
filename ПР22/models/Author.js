// models/Author.js — репозиторий для работы с таблицей authors
const db = require('../db');

const Author = {
    /**
     * Получить список всех авторов с пагинацией
     */
    async findAll({ page = 1, limit = 10 } = {}) {
        const pageNum = Math.max(1, parseInt(page, 10) || 1);
        const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 10));
        const offset = (pageNum - 1) * limitNum;

        const [{ count }] = await db('authors').count('id as count');
        const total = Number(count);

        const items = await db('authors')
            .select('*')
            .orderBy('id', 'asc')
            .limit(limitNum)
            .offset(offset);

        return {
            data: items,
            pagination: {
                total,
                page: pageNum,
                limit: limitNum,
                totalPages: Math.ceil(total / limitNum) || 1
            }
        };
    },

    /**
     * Получить автора по ID
     */
    async findById(id) {
        return db('authors').where({ id }).first();
    },

    /**
     * Получить автора вместе со всеми его книгами
     */
    async findByIdWithBooks(id) {
        const author = await this.findById(id);
        if (!author) return null;

        const books = await db('books')
            .leftJoin('categories', 'books.category_id', 'categories.id')
            .select('books.*', 'categories.name as category_name')
            .where('books.author_id', id)
            .orderBy('books.year', 'asc');

        return { ...author, books };
    },

    /**
     * Создать нового автора
     */
    async create({ name, bio = '' }) {
        const [id] = await db('authors').insert({
            name,
            bio,
            created_at: new Date().toISOString()
        });
        return this.findById(id);
    },

    /**
     * Обновить автора
     */
    async update(id, { name, bio }) {
        const payload = {
            ...(name !== undefined && { name }),
            ...(bio !== undefined && { bio })
        };
        const affected = await db('authors').where({ id }).update(payload);
        if (!affected) return null;
        return this.findById(id);
    },

    /**
     * Удалить автора
     */
    async delete(id) {
        const existing = await this.findById(id);
        if (!existing) return null;
        await db('authors').where({ id }).del();
        return existing;
    }
};

module.exports = Author;
