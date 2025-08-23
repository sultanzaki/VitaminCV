
import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';

export async function POST(request: Request) {
    try {
        const { code } = await request.json();

        if (!code) {
            return NextResponse.json({ error: 'Voucher code is required.' }, { status: 400 });
        }

        const db = await getDb();
        
        // Use a transaction to safely check and update the voucher
        await db.run('BEGIN');
        
        const voucher = await db.get('SELECT * FROM vouchers WHERE code = ?', code.toUpperCase());

        if (!voucher) {
            await db.run('ROLLBACK');
            return NextResponse.json({ error: 'Voucher tidak valid.' }, { status: 404 });
        }

        if (voucher.usage_count >= voucher.quota) {
            await db.run('ROLLBACK');
            return NextResponse.json({ error: 'Voucher sudah habis atau kedaluwarsa.' }, { status: 400 });
        }
        
        await db.run(
            'UPDATE vouchers SET usage_count = usage_count + 1 WHERE code = ?',
            code.toUpperCase()
        );
        
        await db.run('COMMIT');

        return NextResponse.json({ message: 'Voucher successfully redeemed.' });

    } catch (error) {
        console.error('Voucher redeem error:', error);
        // Ensure transaction is rolled back on error
        const db = await getDb().catch(() => null);
        if (db) await db.run('ROLLBACK').catch(() => {});
        return NextResponse.json({ error: 'Internal server error.' }, { status: 500 });
    }
}

    