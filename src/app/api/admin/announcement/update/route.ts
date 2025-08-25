
import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function POST(request: Request) {
    try {
        const { announcement } = await request.json();
        
        if (announcement === undefined || typeof announcement !== 'string') {
            return NextResponse.json({ error: 'Invalid announcement content' }, { status: 400 });
        }

        const { error } = await db
            .from('settings')
            .upsert({ key: 'announcement', value: announcement });
        
        if (error) throw error;

        return NextResponse.json({ message: 'Announcement updated successfully' }, { status: 200 });

    } catch (error) {
        console.error('Announcement update error:', error);
        return NextResponse.json({ error: 'Failed to update announcement' }, { status: 500 });
    }
}
