
import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';

// This is a simplified example and lacks authentication.
// In a real app, you MUST protect this endpoint to ensure only admins can access it.
export async function GET() {
    try {
        const db = await getDb();
        
        // Query for transaction data
        const totalTransactionsResult = await db.get('SELECT COUNT(*) as count, SUM(amount) as total FROM transactions WHERE status = ?', 'success');
        
        // Query for voucher usage data
        const totalVouchersUsedResult = await db.get('SELECT SUM(usage_count) as total FROM vouchers');
        
        const totalTransactions = totalTransactionsResult?.count || 0;
        const totalRevenue = totalTransactionsResult?.total || 0;

        // The result of SUM on an empty table is an object with a null value, e.g., { 'SUM(usage_count)': null }.
        // We must safely access this and default to 0.
        const totalVouchersUsed = totalVouchersUsedResult?.['SUM(usage_count)'] || 0;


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

    