// backend/migrations/20260101000001_create_items_table.js
exports.up = async function (knex) {
    await knex.schema.createTable('items', (table) => {
        table.increments('id').primary();
        table.string('title', 255).notNullable();
        table.text('description').defaultTo('');
        table.boolean('completed').notNullable().defaultTo(false);
        table.timestamp('created_at').defaultTo(knex.fn.now());
    });
};

exports.down = async function (knex) {
    await knex.schema.dropTableIfExists('items');
};
