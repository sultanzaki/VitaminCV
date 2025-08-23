
import sqlite3 from 'sqlite3';
import { open, type Database } from 'sqlite';

let db: Database | null = null;

export async function getDb() {
  if (!db) {
    const newDb = await open({
      filename: './database.db', // This file will be created in your project root
      driver: sqlite3.Database,
    });
    
    // Create the transactions table if it doesn't exist
    await newDb.exec(`
      CREATE TABLE IF NOT EXISTS transactions (
        order_id TEXT PRIMARY KEY,
        status TEXT NOT NULL,
        amount INTEGER NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    db = newDb;
  }
  return db;
}
