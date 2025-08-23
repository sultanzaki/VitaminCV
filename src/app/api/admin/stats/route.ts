
import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';

// This is a simplified example and lacks authentication.
// In a real app, you MUST protect this endpoint to ensure only admins can access it.
export async function GET() {
    try {
        const db = await getDb();
        const totalTransactionsResult = await db.get('SELECT COUNT(*) as count, SUM(amount) as total FROM transactions WHERE status = ?', 'success');
        const totalVouchersUsedResult = await db.get('SELECT SUM(usage_count) as total FROM vouchers');
        
        const totalTransactions = totalTransactionsResult?.count || 0;
        // The result for a SUM query on an empty table is `null`, so we must handle it.
        const totalVouchersUsed = totalVouchersUsedResult?.total || 0;

        return NextResponse.json({
            totalTransactions,
            totalRevenue: totalTransactionsResult?.total || 0,
            totalVouchersUsed,
            totalServicesUsed: totalTransactions + totalVouchersUsed,
        });

    } catch (error) {
        console.error('Admin stats error:', error);
        return NextResponse.json({ error: 'Failed to retrieve admin statistics' }, { status: 500 });
    }
}

    