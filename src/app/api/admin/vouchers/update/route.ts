
import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';

export async function POST(request: Request) {
    // In a real app, you MUST protect this endpoint
    try {
        const { code, quota } = await request.json();

        if (!code) {
            return NextResponse.json({ error: 'Voucher code is required' }, { status: 400 });
        }
        if (quota === undefined || typeof quota !== 'number' || quota < 0) {
            return NextResponse.json({ error: 'Invalid quota value' }, { status: 400 });
        }

        const db = await getDb();
        const voucher = await db.get('SELECT * FROM vouchers WHERE code = ?', code);
        
        if (!voucher) {
            return NextResponse.json({ error: 'Voucher not found' }, { status: 404 });
        }
        
        if (quota < voucher.usage_count) {
             return NextResponse.json({ error: `Quota cannot be less than current usage count (${voucher.usage_count})` }, { status: 400 });
        }

        await db.run(
            'UPDATE vouchers SET quota = ? WHERE code = ?',
            quota,
            code
        );

        const updatedVoucher = await db.get('SELECT * FROM vouchers WHERE code = ?', code);
        return NextResponse.json(updatedVoucher, { status: 200 });

    } catch (error) {
        console.error('Voucher update error:', error);
        return NextResponse.json({ error: 'Failed to update voucher' }, { status: 500 });
    }
}

    