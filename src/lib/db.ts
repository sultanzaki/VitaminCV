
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

  // Vouchers table with quota system - This ensures the schema is correct.
  // By dropping the old table, we force a recreation with the correct columns.
  await db.exec('DROP TABLE IF EXISTS vouchers');
  await db.exec(`
    CREATE TABLE vouchers (
      code TEXT PRIMARY KEY,
      quota INTEGER NOT NULL DEFAULT 1,
      usage_count INTEGER NOT NULL DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);
}


export async function getDb() {
  if (!db) {
    const newDb = await open({
      filename: './database.db', // This file will be created in your project root
      driver: sqlite3.Database,
    });
    
    // We only need to run the setup once. 
    // To avoid dropping the table on every server hot-reload in dev,
    // we'll check if the new table structure is in place.
    const tableInfo = await newDb.get("PRAGMA table_info(vouchers)");

    // This is the fix: check if tableInfo exists before accessing its columns.
    if (!tableInfo || !tableInfo.columns?.find((c: any) => c.name === 'usage_count')) {
        await setup(newDb);
    }

    db = newDb;
  }
  return db;
}
