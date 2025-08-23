
import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';

export async function GET() {
    // In a real app, you MUST protect this endpoint
    try {
        const db = await getDb();
        const vouchers = await db.all('SELECT * FROM vouchers ORDER BY created_at DESC');
        // Ensure we always return an array, even if the query result is undefined/null
        return NextResponse.json(vouchers || []);
    } catch (error) {
        console.error('Failed to retrieve vouchers:', error);
        const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';
        return NextResponse.json({ error: `Failed to retrieve vouchers: ${errorMessage}` }, { status: 500 });
    }
}

    