// migrations/20260101000001_create_library_tables.js
// Создание таблиц authors, categories и books со связями (foreign keys)

exports.up = async function (knex) {
    await knex.schema.createTable('authors', (table) => {
        table.increments('id').primary();
        table.string('name', 255).notNullable();
        table.text('bio');
        table.timestamp('created_at').defaultTo(knex.fn.now());
    });

    await knex.schema.createTable('categories', (table) => {
        table.increments('id').primary();
        table.string('name', 150).notNullable().unique();
        table.text('description');
    });

    await knex.schema.createTable('books', (table) => {
        table.increments('id').primary();
        table.string('title', 255).notNullable();
        table
            .integer('author_id')
            .unsigned()
            .notNullable()
            .references('id')
            .inTable('authors')
            .onDelete('CASCADE');
        table
            .integer('category_id')
            .unsigned()
            .references('id')
            .inTable('categories')
            .onDelete('SET NULL');
        table.string('isbn', 50).unique();
        table.integer('year');
        table.timestamp('created_at').defaultTo(knex.fn.now());
        table.timestamp('updated_at').defaultTo(knex.fn.now());

        table.index(['author_id'], 'idx_books_author_id');
        table.index(['category_id'], 'idx_books_category_id');
    });
};

exports.down = async function (knex) {
    await knex.schema.dropTableIfExists('books');
    await knex.schema.dropTableIfExists('categories');
    await knex.schema.dropTableIfExists('authors');
};
