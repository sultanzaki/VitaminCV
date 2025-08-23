
import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';

// This endpoint is for the frontend to check the payment status
export async function GET(request: Request, { params }: { params: { orderId: string } }) {
    const orderId = params.orderId;

    if (!orderId) {
        return NextResponse.json({ error: 'Order ID is required' }, { status: 400 });
    }

    try {
        const db = await getDb();
        const transaction = await db.get('SELECT status FROM transactions WHERE order_id = ?', orderId);

        if (!transaction) {
            return NextResponse.json({ error: 'Transaction not found' }, { status: 404 });
        }

        return NextResponse.json({ status: transaction.status });
    } catch (error) {
        console.error('Database query error:', error);
        return NextResponse.json({ error: 'Failed to retrieve payment status' }, { status: 500 });
    }
}
