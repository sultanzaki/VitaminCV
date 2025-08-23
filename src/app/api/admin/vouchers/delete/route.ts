
import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';

export async function POST(request: Request) {
    // In a real app, you MUST protect this endpoint
    try {
        const { code } = await request.json();

        if (!code) {
            return NextResponse.json({ error: 'Voucher code is required' }, { status: 400 });
        }

        const db = await getDb();
        const result = await db.run('DELETE FROM vouchers WHERE code = ?', code);

        if (result.changes === 0) {
            return NextResponse.json({ error: 'Voucher not found' }, { status: 404 });
        }

        return NextResponse.json({ message: 'Voucher deleted successfully' }, { status: 200 });

    } catch (error) {
        console.error('Voucher deletion error:', error);
        return NextResponse.json({ error: 'Failed to delete voucher' }, { status: 500 });
    }
}
