const Database = require('better-sqlite3');
const path = require('path');

const dbPath = path.join(__dirname, 'data.db');
const db = new Database(dbPath);

function init() {
  db.exec(`
    PRAGMA foreign_keys = ON;
    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      price REAL NOT NULL,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS videos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      product_id INTEGER NOT NULL,
      video_url TEXT NOT NULL,
      title TEXT NOT NULL,
      FOREIGN KEY(product_id) REFERENCES products(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS engagement_events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      video_id INTEGER NOT NULL,
      event_type TEXT NOT NULL,
      timestamp TEXT DEFAULT (datetime('now')),
      FOREIGN KEY(video_id) REFERENCES videos(id) ON DELETE CASCADE
    );
  `);
}

function seedIfEmpty() {
  const pCount = db.prepare('SELECT COUNT(*) AS c FROM products').get().c;
  if (pCount > 0) return;

  const insertProduct = db.prepare('INSERT INTO products (name, price) VALUES (?, ?)');
  const insertVideo = db.prepare('INSERT INTO videos (product_id, video_url, title) VALUES (?, ?, ?)');

  const prod1 = insertProduct.run('Blue Hoodie', 49.99).lastInsertRowid;
  const prod2 = insertProduct.run('Sneakers', 89.99).lastInsertRowid;
  const prod3 = insertProduct.run('Sunglasses', 129.0).lastInsertRowid;

  insertVideo.run(prod1, 'https://example.com/video1.mp4', 'Blue Hoodie Demo');
  insertVideo.run(prod2, 'https://example.com/video2.mp4', 'Sneakers Walkthrough');
  insertVideo.run(prod3, 'https://example.com/video3.mp4', 'Sunglasses Features');

  const insertEvent = db.prepare('INSERT INTO engagement_events (video_id, event_type) VALUES (?, ?)');
  // seed some events
  for (let i = 0; i < 50; i++) insertEvent.run(1, 'view');
  for (let i = 0; i < 10; i++) insertEvent.run(1, 'click');
  for (let i = 0; i < 3; i++) insertEvent.run(1, 'add_to_cart');

  for (let i = 0; i < 80; i++) insertEvent.run(2, 'view');
  for (let i = 0; i < 20; i++) insertEvent.run(2, 'click');
  for (let i = 0; i < 5; i++) insertEvent.run(2, 'add_to_cart');

  for (let i = 0; i < 30; i++) insertEvent.run(3, 'view');
  for (let i = 0; i < 5; i++) insertEvent.run(3, 'click');
}

module.exports = { db, init, seedIfEmpty };