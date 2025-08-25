
import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export const revalidate = 0;

export async function GET() {
    try {
        // Query for transaction data
        const { data: transactionsData, error: transactionsError } = await db
            .from('transactions')
            .select('order_id, amount')
            .eq('status', 'success');

        if (transactionsError) throw transactionsError;

        const totalTransactions = transactionsData?.length || 0;
        const totalRevenue = transactionsData?.reduce((sum, t) => sum + t.amount, 0) || 0;

        // Query for voucher usage data
        const { data: vouchersData, error: vouchersError } = await db
            .from('vouchers')
            .select('usage_count');

        if (vouchersError) throw vouchersError;

        const totalVouchersUsed = vouchersData?.reduce((sum, v) => sum + v.usage_count, 0) || 0;

        return NextResponse.json({
            totalTransactions,
            totalRevenue: totalRevenue,
            totalVouchersUsed: totalVouchersUsed,
            totalServicesUsed: totalTransactions + totalVouchersUsed,
        });

    } catch (error) {
        console.error('Admin stats error:', error);
        const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';
        return NextResponse.json({ error: `Failed to retrieve admin statistics: ${errorMessage}` }, { status: 500 });
    }
}
