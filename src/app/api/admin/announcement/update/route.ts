
import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';

export async function POST(request: Request) {
    // In a real app, you MUST protect this endpoint to ensure only admins can access it.
    // We are assuming a check has happened upstream (e.g., in middleware or via a secure session).
    
    try {
        const { announcement } = await request.json();

        // The announcement can be an empty string to clear it
        if (announcement === undefined || typeof announcement !== 'string') {
            return NextResponse.json({ error: 'Invalid announcement content' }, { status: 400 });
        }

        const db = await getDb();

        // Use UPSERT logic: INSERT or REPLACE the value for the 'announcement' key.
        await db.run(
            `INSERT INTO settings (key, value) VALUES ('announcement', ?)
             ON CONFLICT(key) DO UPDATE SET value = excluded.value`,
            announcement
        );

        return NextResponse.json({ message: 'Announcement updated successfully' }, { status: 200 });

    } catch (error) {
        console.error('Announcement update error:', error);
        return NextResponse.json({ error: 'Failed to update announcement' }, { status: 500 });
    }
}
