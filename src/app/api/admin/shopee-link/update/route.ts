
import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function POST(request: Request) {
    try {
        const { shopeeLink } = await request.json();
        
        if (shopeeLink === undefined || typeof shopeeLink !== 'string') {
            return NextResponse.json({ error: 'Invalid Shopee link content' }, { status: 400 });
        }

        const { error } = await db
            .from('settings')
            .upsert({ key: 'shopeeLink', value: shopeeLink });
        
        if (error) throw error;

        return NextResponse.json({ message: 'Shopee link updated successfully' }, { status: 200 });

    } catch (error) {
        console.error('Shopee link update error:', error);
        return NextResponse.json({ error: 'Failed to update Shopee link' }, { status: 500 });
    }
}

    