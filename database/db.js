// SQLite DB setup
const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('./database/bot.db');

db.serialize(() => {
  db.run(`CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    name TEXT,
    point INTEGER DEFAULT 0
  )`);
});

module.exports = db;
