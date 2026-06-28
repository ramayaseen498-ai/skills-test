const mysql = require('mysql2/promise');

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT) || 3307,
  user: process.env.DB_USER || 'todo_user',
  password: process.env.DB_PASSWORD || 'todo_pass',
  database: process.env.DB_NAME || 'todo_app',
  waitForConnections: true,
  connectionLimit: 10,
});

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const initDb = async (retries = 30) => {
  for (let i = 0; i < retries; i++) {
    try {
      await pool.execute('SELECT 1');
      break;
    } catch {
      if (i === retries - 1) throw new Error('Could not connect to MySQL after retries');
      await sleep(2000);
    }
  }

  await pool.execute(`
    CREATE TABLE IF NOT EXISTS users (
      id INT AUTO_INCREMENT PRIMARY KEY,
      username VARCHAR(50) UNIQUE NOT NULL,
      email VARCHAR(100) UNIQUE NOT NULL,
      password VARCHAR(255) NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);

  await pool.execute(`
    CREATE TABLE IF NOT EXISTS todos (
      id INT AUTO_INCREMENT PRIMARY KEY,
      title VARCHAR(255) NOT NULL,
      status VARCHAR(20) NOT NULL DEFAULT 'pending',
      color VARCHAR(7) NOT NULL,
      priority VARCHAR(10) NOT NULL DEFAULT 'medium',
      due_date DATETIME,
      user_id INT NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )
  `);

  try {
    await pool.execute(`ALTER TABLE todos ADD COLUMN priority VARCHAR(10) NOT NULL DEFAULT 'medium'`);
  } catch (_) { /* column exists */ }
  try {
    await pool.execute(`ALTER TABLE todos ADD COLUMN due_date DATETIME`);
  } catch (_) { /* column exists */ }
};

module.exports = { pool, initDb };
