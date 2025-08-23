
import { NextResponse } from 'next/server';

// POST /api/create-payment
export async function POST(request: Request) {
    const { orderId, amount } = await request.json();

    if (!process.env.MIDTRANS_SERVER_KEY) {
        throw new Error('MIDTRANS_SERVER_KEY is not set in the environment variables.');
    }
    
    // Encode Server Key for Basic Auth
    const serverKey = process.env.MIDTRANS_SERVER_KEY;
    const base64ServerKey = Buffer.from(serverKey + ':').toString('base64');

    const transactionDetails = {
        transaction_details: {
            order_id: orderId,
            gross_amount: amount,
        },
        credit_card: {
            secure: true,
        },
        item_details: [{
            id: 'PROD-001',
            price: amount,
            quantity: 1,
            name: 'Full CV Analysis Report',
            merchant_name: "CV Buddy"
        }],
        customer_details: {
            first_name: 'Guest',
            last_name: 'User',
            email: 'guest@example.com',
            phone: '08123456789'
        }
    };
    
    try {
        const response = await fetch('https://app.sandbox.midtrans.com/snap/v1/transactions', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json',
                'Authorization': `Basic ${base64ServerKey}`,
            },
            body: JSON.stringify(transactionDetails),
        });

        if (!response.ok) {
            const errorBody = await response.json();
            console.error('Midtrans API error:', errorBody);
            return NextResponse.json({ error: 'Failed to create transaction with Midtrans.', details: errorBody }, { status: response.status });
        }

        const data = await response.json();
        return NextResponse.json({ token: data.token });

    } catch (error) {
        console.error('Internal server error:', error);
        if (error instanceof Error) {
            return NextResponse.json({ error: 'Internal server error.', details: error.message }, { status: 500 });
        }
        return NextResponse.json({ error: 'An unknown error occurred.' }, { status: 500 });
    }
}
