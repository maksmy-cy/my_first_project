// db.js — настройка подключения к SQLite базе данных через Knex
const knex = require('knex');
const config = require('./knexfile');

const db = knex(config.development);

module.exports = db;
