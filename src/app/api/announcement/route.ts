
import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export const revalidate = 0;

export async function GET() {
    try {
        const { data, error } = await db
            .from('settings')
            .select('value')
            .eq('key', 'announcement')
            .single();

        if (error && error.code !== 'PGRST116') { // Ignore 'Range not found' errors, which mean no row exists
            throw error;
        }
        
        return NextResponse.json({ announcement: data?.value || null });

    } catch (error) {
        console.error('Failed to retrieve announcement:', error);
        return NextResponse.json({ error: 'Failed to retrieve announcement' }, { status: 500 });
    }
}
