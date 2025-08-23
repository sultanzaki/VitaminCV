
import sqlite3 from 'sqlite3';
import { open, type Database } from 'sqlite';

let db: Database | null = null;

// A simple migration runner
async function runMigrations(db: Database) {
    // Migration 1: Initial setup for transactions
    await db.exec(`
      CREATE TABLE IF NOT EXISTS transactions (
        order_id TEXT PRIMARY KEY,
        status TEXT NOT NULL,
        amount INTEGER NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Check if the new 'vouchers' table exists
    const vouchersTableInfo = await db.get("PRAGMA table_info(vouchers)");

    if (!vouchersTableInfo) {
        console.log("Running migration for 'vouchers' table...");
        await db.exec('BEGIN TRANSACTION;');
        try {
            // Create the new table
            await db.exec(`
                CREATE TABLE vouchers (
                    code TEXT PRIMARY KEY,
                    quota INTEGER NOT NULL DEFAULT 1,
                    usage_count INTEGER NOT NULL DEFAULT 0,
                    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
                )
            `);
            
            // Drop any old temporary voucher table if it exists to ensure a clean state
            await db.exec('DROP TABLE IF EXISTS _vouchers_old');

            await db.exec('COMMIT;');
            console.log("Vouchers table migration completed successfully.");
        } catch (e) {
            await db.exec('ROLLBACK;');
            console.error("Voucher migration failed:", e);
            throw e;
        }
    }
}


export async function getDb() {
  if (!db) {
    const newDb = await open({
      filename: './database.db', // This file will be created in your project root
      driver: sqlite3.Database,
    });
    
    await runMigrations(newDb);

    db = newDb;
  }
  return db;
}
