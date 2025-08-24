
import sqlite3 from 'sqlite3';
import { open, type Database } from 'sqlite';

let db: Database | null = null;

async function setup(db: Database) {
  // Main transaction table
  await db.exec(`
    CREATE TABLE IF NOT EXISTS transactions (
      order_id TEXT PRIMARY KEY,
      status TEXT NOT NULL,
      amount INTEGER NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // Vouchers table
  await db.exec(`
    CREATE TABLE IF NOT EXISTS vouchers (
      code TEXT PRIMARY KEY,
      quota INTEGER NOT NULL DEFAULT 1,
      usage_count INTEGER NOT NULL DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);
  
  // Settings table for announcements and other global settings
  await db.exec(`
    CREATE TABLE IF NOT EXISTS settings (
        key TEXT PRIMARY KEY,
        value TEXT
    );
  `);
}


export async function getDb() {
  if (!db) {
    const newDb = await open({
      filename: './database.db', // This file will be created in your project root
      driver: sqlite3.Database,
    });
    
    await setup(newDb);

    db = newDb;
  }
  return db;
}
