
import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function POST(request: Request) {
    try {
        const { code, quota } = await request.json();
        const upperCaseCode = code.trim().toUpperCase();

        if (!upperCaseCode || upperCaseCode.length === 0) {
            return NextResponse.json({ error: 'Voucher code is required' }, { status: 400 });
        }
        if (quota === undefined || typeof quota !== 'number' || quota < 1) {
             return NextResponse.json({ error: 'Quota must be at least 1' }, { status: 400 });
        }

        const { data, error } = await db
            .from('vouchers')
            .insert({ code: upperCaseCode, quota })
            .select()
            .single();

        if (error) {
            if (error.code === '23505') { // Unique violation
                return NextResponse.json({ error: 'Voucher code already exists.' }, { status: 409 });
            }
            throw error;
        }

        return NextResponse.json(data, { status: 201 });

    } catch (error) {
        console.error('Voucher creation error:', error);
        return NextResponse.json({ error: 'Failed to create voucher' }, { status: 500 });
    }
}
