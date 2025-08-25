
import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function POST(request: Request) {
    try {
        const { code, quota } = await request.json();

        if (!code) {
            return NextResponse.json({ error: 'Voucher code is required' }, { status: 400 });
        }
        if (quota === undefined || typeof quota !== 'number' || quota < 0) {
            return NextResponse.json({ error: 'Invalid quota value' }, { status: 400 });
        }
        
        // First, get the current voucher state
        const { data: voucher, error: fetchError } = await db
            .from('vouchers')
            .select('usage_count')
            .eq('code', code)
            .single();

        if (fetchError || !voucher) {
            return NextResponse.json({ error: 'Voucher not found' }, { status: 404 });
        }
        
        if (quota < voucher.usage_count) {
             return NextResponse.json({ error: `Quota cannot be less than current usage count (${voucher.usage_count})` }, { status: 400 });
        }

        const { data: updatedVoucher, error: updateError } = await db
            .from('vouchers')
            .update({ quota })
            .eq('code', code)
            .select()
            .single();
        
        if (updateError) throw updateError;
        
        return NextResponse.json(updatedVoucher, { status: 200 });

    } catch (error) {
        console.error('Voucher update error:', error);
        return NextResponse.json({ error: 'Failed to update voucher' }, { status: 500 });
    }
}
