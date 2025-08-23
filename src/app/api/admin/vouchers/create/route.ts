
import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';

export async function POST(request: Request) {
    // In a real app, you MUST protect this endpoint
    
    try {
        const { code } = await request.json();

        if (!code || typeof code !== 'string' || code.trim().length === 0) {
            return NextResponse.json({ error: 'Voucher code is required' }, { status: 400 });
        }

        const db = await getDb();
        
        try {
             await db.run(
                'INSERT INTO vouchers (code) VALUES (?)',
                code.trim().toUpperCase()
            );
            return NextResponse.json({ message: 'Voucher created', code: code.trim().toUpperCase() }, { status: 201 });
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
