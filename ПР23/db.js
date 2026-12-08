// db.js — подключение к SQLite через Knex
const knex = require('knex');
const config = require('./knexfile');

const db = knex(config.development);

module.exports = db;
