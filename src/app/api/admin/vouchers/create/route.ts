
import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';

export async function POST(request: Request) {
    // In a real app, you MUST protect this endpoint
    
    try {
        const { code, quota } = await request.json();

        if (!code || typeof code !== 'string' || code.trim().length === 0) {
            return NextResponse.json({ error: 'Voucher code is required' }, { status: 400 });
        }
        
        if (quota === undefined || typeof quota !== 'number' || quota < 1) {
            return NextResponse.json({ error: 'Quota must be a number greater than 0' }, { status: 400 });
        }

        const db = await getDb();
        
        try {
             await db.run(
                'INSERT INTO vouchers (code, quota) VALUES (?, ?)',
                code.trim().toUpperCase(),
                quota
            );
            const newVoucher = await db.get('SELECT * FROM vouchers WHERE code = ?', code.trim().toUpperCase());
            return NextResponse.json(newVoucher, { status: 201 });
        } catch (e: any) {
            if (e.code === 'SQLITE_CONSTRAINT') {
                 return NextResponse.json({ error: 'Voucher code already exists.' }, { status: 409 });
            }
            throw e;
        }

    } catch (error) {
        console.error('Voucher creation error:', error);
        return NextResponse.json({ error: 'Failed to create voucher' }, { status: 500 });
    }
}
