
import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';

export const revalidate = 0; // Don't cache this route

export async function GET() {
    try {
        const db = await getDb();
        const result = await db.get("SELECT value FROM settings WHERE key = 'announcement'");
        
        return NextResponse.json({ announcement: result?.value || null });

    } catch (error) {
        console.error('Failed to retrieve announcement:', error);
        return NextResponse.json({ error: 'Failed to retrieve announcement' }, { status: 500 });
    }
}
