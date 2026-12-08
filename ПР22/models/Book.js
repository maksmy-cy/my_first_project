// models/Book.js — модель и репозиторий для работы с таблицей books
const db = require('../db');

const Book = {
    /**
     * Получить все книги с пагинацией и данными автора/категории
     */
    async findAll({ page = 1, limit = 10, author_id, category_id } = {}) {
        const pageNum = Math.max(1, parseInt(page, 10) || 1);
        const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 10));
        const offset = (pageNum - 1) * limitNum;

        const baseQuery = db('books')
            .leftJoin('authors', 'books.author_id', 'authors.id')
            .leftJoin('categories', 'books.category_id', 'categories.id');

        if (author_id) baseQuery.where('books.author_id', author_id);
        if (category_id) baseQuery.where('books.category_id', category_id);

        const [{ count }] = await baseQuery.clone().count('books.id as count');
        const total = Number(count);

        const items = await baseQuery
            .clone()
            .select(
                'books.*',
                'authors.name as author_name',
                'categories.name as category_name'
            )
            .orderBy('books.id', 'asc')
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
     * Найти книгу по ID
     */
    async findById(id) {
        return db('books')
            .leftJoin('authors', 'books.author_id', 'authors.id')
            .leftJoin('categories', 'books.category_id', 'categories.id')
            .select(
                'books.*',
                'authors.name as author_name',
                'categories.name as category_name'
            )
            .where('books.id', id)
            .first();
    },

    /**
     * Создать новую книгу
     */
    async create({ title, author_id, category_id = null, isbn = null, year = null }) {
        const now = new Date().toISOString();
        const [id] = await db('books').insert({
            title,
            author_id,
            category_id,
            isbn,
            year,
            created_at: now,
            updated_at: now
        });
        return this.findById(id);
    },

    /**
     * Обновить книгу по ID
     */
    async update(id, data) {
        const updatePayload = {
            ...(data.title !== undefined && { title: data.title }),
            ...(data.author_id !== undefined && { author_id: data.author_id }),
            ...(data.category_id !== undefined && { category_id: data.category_id }),
            ...(data.isbn !== undefined && { isbn: data.isbn }),
            ...(data.year !== undefined && { year: data.year }),
            updated_at: new Date().toISOString()
        };

        const affected = await db('books').where({ id }).update(updatePayload);
        if (!affected) return null;
        return this.findById(id);
    },

    /**
     * Удалить книгу по ID
     */
    async delete(id) {
        const existing = await this.findById(id);
        if (!existing) return null;
        await db('books').where({ id }).del();
        return existing;
    }
};

module.exports = Book;
