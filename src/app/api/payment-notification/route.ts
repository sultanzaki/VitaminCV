
import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import * as crypto from 'crypto';

// This endpoint receives notifications from Midtrans
export async function POST(request: Request) {
    const notification = await request.json();

    if (!process.env.MIDTRANS_SERVER_KEY) {
        console.error('MIDTRANS_SERVER_KEY is not set');
        return NextResponse.json({ status: 'error', message: 'Server configuration error' }, { status: 500 });
    }

    // 1. Validate the signature key to ensure the notification is from Midtrans
    const signatureKey = crypto.createHash('sha512')
                             .update(notification.order_id + notification.status_code + notification.gross_amount + process.env.MIDTRANS_SERVER_KEY)
                             .digest('hex');

    if (signatureKey !== notification.signature_key) {
        return NextResponse.json({ status: 'error', message: 'Invalid signature' }, { status: 403 });
    }

    // 2. Safely update the database
    const order_id = notification.order_id;
    const transaction_status = notification.transaction_status;
    const fraud_status = notification.fraud_status;

    const db = await getDb();
    
    let newStatus = 'pending';

    if (transaction_status == 'capture') {
        if (fraud_status == 'accept') {
            newStatus = 'success';
        }
    } else if (transaction_status == 'settlement') {
        newStatus = 'success';
    } else if (transaction_status == 'cancel' || transaction_status == 'deny' || transaction_status == 'expire') {
        newStatus = 'failure';
    }

    try {
        await db.run(
            'UPDATE transactions SET status = ? WHERE order_id = ?',
            newStatus,
            order_id
        );
    } catch (dbError) {
        console.error('Database update error:', dbError);
        return NextResponse.json({ status: 'error', message: 'Database update failed' }, { status: 500 });
    }

    // 3. Respond to Midtrans
    return NextResponse.json({ status: 'ok' });
}
