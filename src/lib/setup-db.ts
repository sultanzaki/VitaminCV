
import { config } from 'dotenv';
config({ path: '.env' });

import { createClient } from '@supabase/supabase-js';

async function setupDatabase() {
  const serviceKey = process.env.SUPABASE_SERVICE_KEY;
  if (!serviceKey) {
    throw new Error("SUPABASE_SERVICE_KEY is not defined in .env. Please get it from your Supabase project's API settings.");
  }
  
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!url) {
    throw new Error("NEXT_PUBLIC_SUPABASE_URL is not defined in .env");
  }

  const supabaseAdmin = createClient(url, serviceKey);

  console.log("Setting up database schema...");

  // You might need to create this function in your Supabase SQL editor if it doesn't exist.
  // Go to SQL Editor > New Query and run:
  // CREATE OR REPLACE FUNCTION exec(sql text) RETURNS void AS $$
  // BEGIN
  //   EXECUTE sql;
  // END;
  // $$ LANGUAGE plpgsql;
  const setupSql = `
    DROP TABLE IF EXISTS public.transactions CASCADE;
    DROP TABLE IF EXISTS public.vouchers CASCADE;
    DROP TABLE IF EXISTS public.settings CASCADE;

    CREATE TABLE IF NOT EXISTS public.transactions (
      order_id TEXT PRIMARY KEY,
      status TEXT NOT NULL,
      amount BIGINT NOT NULL,
      created_at TIMESTAMPTZ DEFAULT NOW()
    );
    GRANT ALL ON TABLE public.transactions TO anon, authenticated, service_role;

    CREATE TABLE IF NOT EXISTS public.vouchers (
      code TEXT PRIMARY KEY,
      quota INTEGER NOT NULL DEFAULT 1,
      usage_count INTEGER NOT NULL DEFAULT 0,
      created_at TIMESTAMPTZ DEFAULT NOW()
    );
    GRANT ALL ON TABLE public.vouchers TO anon, authenticated, service_role;
    
    CREATE TABLE IF NOT EXISTS public.settings (
      key TEXT PRIMARY KEY,
      value TEXT
    );
    GRANT ALL ON TABLE public.settings TO anon, authenticated, service_role;

    -- Enable Row Level Security (RLS) for all tables
    ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;
    ALTER TABLE public.vouchers ENABLE ROW LEVEL SECURITY;
    ALTER TABLE public.settings ENABLE ROW LEVEL SECURITY;

    -- Create policies to allow public access (anon role)
    -- This is permissive; you might want to restrict this more in a real app.
    DROP POLICY IF EXISTS "Public full access on transactions" ON public.transactions;
    CREATE POLICY "Public full access on transactions" ON public.transactions FOR ALL TO anon USING (true) WITH CHECK (true);
    
    DROP POLICY IF EXISTS "Public full access on vouchers" ON public.vouchers;
    CREATE POLICY "Public full access on vouchers" ON public.vouchers FOR ALL TO anon USING (true) WITH CHECK (true);

    DROP POLICY IF EXISTS "Public full access on settings" ON public.settings;
    CREATE POLICY "Public full access on settings" ON public.settings FOR ALL TO anon USING (true) WITH CHECK (true);
  `;

  const { error } = await supabaseAdmin.rpc('exec', { sql: setupSql });

  if (error) {
    console.error("Error setting up database:", error);
    if (error.message.includes('function exec(sql => text) does not exist')) {
        console.error('\nHint: You need to create the exec() function in your Supabase SQL Editor. See comments in src/lib/setup-db.ts for instructions.');
    }
  } else {
    console.log("Database schema created successfully.");
    
    console.log("Creating RPC function for redeeming vouchers...");
    const { error: rpcError } = await supabaseAdmin.rpc('exec', { sql: `
      CREATE OR REPLACE FUNCTION redeem_voucher(p_code TEXT)
      RETURNS TEXT
      LANGUAGE plpgsql
      AS $$
      DECLARE
        voucher_record RECORD;
      BEGIN
        SELECT * INTO voucher_record FROM public.vouchers WHERE code = p_code;

        IF NOT FOUND THEN
          RETURN 'Voucher not found';
        END IF;

        IF voucher_record.usage_count >= voucher_record.quota THEN
          RETURN 'Voucher has no quota remaining';
        END IF;

        UPDATE public.vouchers
        SET usage_count = usage_count + 1
        WHERE code = p_code;

        RETURN 'Voucher redeemed successfully';
      END;
      $$;
    `});

    if (rpcError) {
      console.error("Error creating RPC function:", rpcError);
    } else {
      console.log("RPC function 'redeem_voucher' created successfully.");
    }
    
    console.log("IMPORTANT: RLS (Row Level Security) has been enabled and permissive policies have been added. Review these for production.");
  }
}

setupDatabase();
