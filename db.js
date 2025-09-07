const sqlite3 = require("sqlite3").verbose();
const path = require("path");
const DB_PATH = process.env.DATABASE_FILE || path.join(__dirname, "users.db");

function openDb() {
  const db = new sqlite3.Database(DB_PATH);
  // wrap run/get/all into promises
  db.runAsync = function (sql, params = []) {
    return new Promise((resolve, reject) => {
      this.run(sql, params, function (err) {
        if (err) reject(err);
        else resolve(this);
      });
    });
  };
  db.getAsync = function (sql, params = []) {
    return new Promise((resolve, reject) => {
      this.get(sql, params, (err, row) => {
        if (err) reject(err);
        else resolve(row);
      });
    });
  };
  db.allAsync = function (sql, params = []) {
    return new Promise((resolve, reject) => {
      this.all(sql, params, (err, rows) => {
        if (err) reject(err);
        else resolve(rows);
      });
    });
  };
  return db;
}

async function initDB() {
  const db = openDb();
  // Create table if not exists
  await db.runAsync(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL
    )
  `);
  return db;
}

module.exports = { initDB };
