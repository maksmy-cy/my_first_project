// knexfile.js — конфигурация миграций и сидов Knex
const path = require('path');

module.exports = {
    development: {
        client: 'sqlite3',
        connection: {
            filename: path.join(__dirname, 'database.db')
        },
        useNullAsDefault: true,
        migrations: {
            directory: path.join(__dirname, 'migrations')
        },
        seeds: {
            directory: path.join(__dirname, 'seeds')
        },
        pool: {
            afterCreate: (conn, done) => {
                // Включаем проверку внешних ключей в SQLite
                conn.run('PRAGMA foreign_keys = ON', done);
            }
        }
    }
};
