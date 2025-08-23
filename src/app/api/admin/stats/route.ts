
import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';

// This is a simplified example and lacks authentication.
// In a real app, you MUST protect this endpoint to ensure only admins can access it.
export async function GET() {
    try {
        const db = await getDb();
        const totalTransactionsResult = await db.get('SELECT COUNT(*) as count, SUM(amount) as total FROM transactions WHERE status = ?', 'success');
        const recentTransactions = await db.all('SELECT * FROM transactions ORDER BY created_at DESC LIMIT 10');

        return NextResponse.json({
            totalTransactions: totalTransactionsResult?.count || 0,
            totalRevenue: totalTransactionsResult?.total || 0,
            recentTransactions: recentTransactions || [],
        });

    } catch (error) {
        console.error('Admin stats error:', error);
        return NextResponse.json({ error: 'Failed to retrieve admin statistics' }, { status: 500 });
    }
}
