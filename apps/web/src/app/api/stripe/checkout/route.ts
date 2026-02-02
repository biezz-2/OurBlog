import { NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'

export async function POST(req: Request) {
    const { priceId } = await req.json()
    // Stub
    return NextResponse.json({ url: '#' })
}
