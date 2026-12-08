// backend/db.js — инициализация подключения к БД в зависимости от NODE_ENV
const knex = require('knex');
const config = require('./knexfile');

const environment = process.env.NODE_ENV === 'production' && process.env.DATABASE_URL
    ? 'production'
    : 'development';

const db = knex(config[environment]);

module.exports = db;
