
import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';

// This is a simplified example and lacks authentication.
// In a real app, you MUST protect this endpoint to ensure only admins can access it.
export async function GET() {
    try {
        const db = await getDb();

        const totalTransactionsResult = await db.get('SELECT COUNT(*) as count FROM transactions WHERE status = ?', 'success');
        const totalVouchersUsedResult = await db.get('SELECT SUM(usage_count) as total FROM vouchers');
        const totalRevenueResult = await db.get('SELECT SUM(amount) as total FROM transactions WHERE status = ?', 'success');
        const recentTransactions = await db.all('SELECT * FROM transactions ORDER BY created_at DESC LIMIT 10');

        const totalTransactions = totalTransactionsResult?.count || 0;
        const totalVouchersUsed = totalVouchersUsedResult?.total || 0;
        const totalRevenue = totalRevenueResult?.total || 0;
        
        const totalServicesUsed = totalTransactions + totalVouchersUsed;

        return NextResponse.json({
            totalTransactions: totalTransactions,
            totalRevenue: totalRevenue,
            recentTransactions: recentTransactions || [],
            totalServicesUsed: totalServicesUsed,
        });

    } catch (error) {
        console.error('Admin stats error:', error);
        return NextResponse.json({ error: 'Failed to retrieve admin statistics' }, { status: 500 });
    }
}
