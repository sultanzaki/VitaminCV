
import sqlite3 from 'sqlite3';
import { open, type Database } from 'sqlite';

let db: Database | null = null;

// A simple migration runner
async function runMigrations(db: Database) {
    // Migration 1: Initial setup
    await db.exec(`
      CREATE TABLE IF NOT EXISTS transactions (
        order_id TEXT PRIMARY KEY,
        status TEXT NOT NULL,
        amount INTEGER NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);
    await db.exec(`
        CREATE TABLE IF NOT EXISTS _vouchers_old (
            code TEXT PRIMARY KEY,
            is_used BOOLEAN NOT NULL DEFAULT 0,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            used_at DATETIME
        )
    `);

    // Migration 2: Add quota to vouchers (replaces is_used)
    const vouchersTableInfo = await db.get("PRAGMA table_info(vouchers)");
    const hasQuotaColumn = vouchersTableInfo?.some(col => col.name === 'quota');

    if (!hasQuotaColumn) {
        console.log("Running migration to add quota to vouchers table...");
        await db.exec('BEGIN TRANSACTION;');
        try {
            await db.exec(`
                CREATE TABLE IF NOT EXISTS vouchers (
                    code TEXT PRIMARY KEY,
                    quota INTEGER NOT NULL DEFAULT 1,
                    usage_count INTEGER NOT NULL DEFAULT 0,
                    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
                )
            `);
            // If the old table exists and has data, you might want to migrate it.
            // For simplicity here, we assume a fresh start or manual data migration.
            await db.exec('DROP TABLE IF EXISTS _vouchers_old');
            await db.exec('COMMIT;');
            console.log("Migration completed successfully.");
        } catch (e) {
            await db.exec('ROLLBACK;');
            console.error("Migration failed:", e);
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
