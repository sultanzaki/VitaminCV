
import { createClient, SupabaseClient } from '@supabase/supabase-js';

// Add { global as any } to mitigate potential issues with multiple instances
// of the Supabase client in development environments.
const globalForSupabase = global as any;

let supabase: SupabaseClient;

if (process.env.NODE_ENV === 'production') {
  supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
} else {
  if (!globalForSupabase.supabase) {
    globalForSupabase.supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    );
  }
  supabase = globalForSupabase.supabase;
}

export const db = supabase;

/**
 * The function to set up the database tables.
 * This should be run via a script, e.g., `npm run db:setup`.
 */
export async function setupDatabase() {
  if (process.env.NODE_ENV === 'production') {
    console.warn("Database setup script should not be run in production.");
    return;
  }

  const client = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    // Use the SERVICE_ROLE_KEY for admin tasks like creating tables.
    // Ensure this key is kept secret and only used in a secure script environment.
    process.env.SUPABASE_SERVICE_KEY!
  );

  console.log('Starting database setup...');

  // Create Transactions Table
  const { error: transactionsError } = await client.rpc('exec', {
    sql: `
      CREATE TABLE IF NOT EXISTS public.transactions (
        order_id TEXT PRIMARY KEY,
        status TEXT NOT NULL,
        amount BIGINT NOT NULL,
        created_at TIMESTAMPTZ DEFAULT NOW()
      );
    `
  });
  if (transactionsError) console.error('Error creating transactions table:', transactionsError.message);
  else console.log('Transactions table checked/created.');


  // Create Vouchers Table
  const { error: vouchersError } = await client.rpc('exec', {
    sql: `
      CREATE TABLE IF NOT EXISTS public.vouchers (
        code TEXT PRIMARY KEY,
        quota INTEGER NOT NULL DEFAULT 1,
        usage_count INTEGER NOT NULL DEFAULT 0,
        created_at TIMESTAMPTZ DEFAULT NOW()
      );
    `
  });
  if (vouchersError) console.error('Error creating vouchers table:', vouchersError.message);
  else console.log('Vouchers table checked/created.');


  // Create Settings Table
  const { error: settingsError } = await client.rpc('exec', {
    sql: `
      CREATE TABLE IF NOT EXISTS public.settings (
        key TEXT PRIMARY KEY,
        value TEXT
      );
    `
  });
  if (settingsError) console.error('Error creating settings table:', settingsError.message);
  else console.log('Settings table checked/created.');

  console.log('Database setup complete.');
}
