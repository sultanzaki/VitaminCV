
import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function POST(request: Request) {
    const { code } = await request.json();
    const upperCaseCode = code?.toUpperCase();

    if (!upperCaseCode) {
        return NextResponse.json({ error: 'Voucher code is required.' }, { status: 400 });
    }

    try {
        const { data, error } = await db.rpc('redeem_voucher', { p_code: upperCaseCode });
        
        if (error) {
            // Handle specific function errors if you defined them
            // For now, a generic error is fine.
            throw error;
        }

        if (data === 'Voucher not found') {
            return NextResponse.json({ error: 'Voucher tidak valid.' }, { status: 404 });
        }
        if (data === 'Voucher has no quota remaining') {
            return NextResponse.json({ error: 'Voucher sudah habis atau kedaluwarsa.' }, { status: 400 });
        }
        if (data === 'Voucher redeemed successfully') {
            return NextResponse.json({ message: 'Voucher successfully redeemed.' });
        }
        
        // Fallback for unexpected responses
        return NextResponse.json({ error: 'An unexpected error occurred during redemption.' }, { status: 500 });

    } catch (error) {
        console.error('Voucher redeem error:', error);
        return NextResponse.json({ error: 'Internal server error.' }, { status: 500 });
    }
}
