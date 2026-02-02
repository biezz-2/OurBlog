import { NextResponse } from 'next/server'
export const dynamic = 'force-dynamic'
export async function POST() {
    return NextResponse.json({ url: "https://via.placeholder.com/800x400" })
}
