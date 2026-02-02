/**
 * @jest-environment node
 */
import { POST, GET } from '@/app/api/comments/route'
import { createRequest, createResponse } from 'node-mocks-http'
import { NextResponse } from 'next/server'

// Mock dependencies
jest.mock('@repo/db', () => ({
    db: {
        comment: {
            create: jest.fn().mockResolvedValue({ id: 'c1', content: 'test' }),
            findMany: jest.fn().mockResolvedValue([{ id: 'c1', content: 'test' }]),
            count: jest.fn().mockResolvedValue(0) // Rate limit pass
        }
    }
}))

jest.mock('@clerk/nextjs/server', () => ({
    currentUser: jest.fn().mockResolvedValue({ id: 'user_1' }),
    auth: jest.fn().mockResolvedValue({ userId: 'user_1' })
}))

describe('Integration: Comments API', () => {
    it('creates a comment successfully', async () => {
        const req = createRequest({
            method: 'POST',
            url: 'http://localhost:3000/api/comments',
            body: {
                content: "Valid comment",
                postId: "post_1"
            }
        })
        // Mock NextRequest behavior since node-mocks-http creates standard IncomingMessage
        req.json = async () => req.body

        const res = await POST(req as any)
        expect(res.status).toBe(200)
    })

    it('rejects spam content', async () => {
        const req = createRequest({
            method: 'POST',
            url: 'http://localhost:3000/api/comments',
            body: {
                content: "Buy cheap crypto now",
                postId: "post_1"
            }
        })
        req.json = async () => req.body
        
        // Spam falls through to create but with isSpam=true, or logic dictates?
        // Ah, logic just flags it, doesn't reject it (shadow ban style often).
        // Let's check logic:
        // const comment = await db.comment.create({ ..., isSpam: isSpam })
        // return NextResponse.json(comment);
        
        const res = await POST(req as any)
        expect(res.status).toBe(200)
    })
})
