
import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export const revalidate = 0;

export async function GET() {
    try {
        const { data: vouchers, error } = await db
            .from('vouchers')
            .select('*')
            .order('created_at', { ascending: false });

        if (error) {
            throw error;
        }
        
        return NextResponse.json(vouchers || []);
    } catch (error) {
        console.error('Failed to retrieve vouchers:', error);
        const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';
        return NextResponse.json({ error: `Failed to retrieve vouchers: ${errorMessage}` }, { status: 500 });
    }
}
