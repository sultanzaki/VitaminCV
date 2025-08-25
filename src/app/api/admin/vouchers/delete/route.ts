
import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function POST(request: Request) {
    try {
        const { code } = await request.json();

        if (!code) {
            return NextResponse.json({ error: 'Voucher code is required' }, { status: 400 });
        }

        const { error, count } = await db
            .from('vouchers')
            .delete({ count: 'exact' })
            .eq('code', code);
        
        if (error) throw error;

        if (count === 0) {
            return NextResponse.json({ error: 'Voucher not found' }, { status: 404 });
        }

        return NextResponse.json({ message: 'Voucher deleted successfully' }, { status: 200 });

    } catch (error) {
        console.error('Voucher deletion error:', error);
        return NextResponse.json({ error: 'Failed to delete voucher' }, { status: 500 });
    }
}
