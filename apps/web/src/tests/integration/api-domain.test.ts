/**
 * @jest-environment node
 */
import { POST } from '@/app/api/domain/route' 
// import { createRequest, createResponse } from 'node-mocks-http'
// import { NextResponse } from 'next/server'

// We need to mock NextResponse because the App Router uses it, but node-mocks-http expects Express-like req/res.
// Actually, App Router handlers take a STANDARD Request object (Web API) and return a Response/NextResponse.
// So we don't need node-mocks-http for the Request, we can just use `new Request()`.

describe('/api/domain Integration', () => {
    it('returns success for valid domain additions', async () => {
        const body = JSON.stringify({ domain: 'test.mock.com' })
        const req = new Request('http://localhost:3000/api/domain', {
            method: 'POST',
            body
        })

        const res = await POST(req)
        const json = await res.json()

        expect(res.status).toBe(200)
        expect(json.success).toBe(true)
    })
})
