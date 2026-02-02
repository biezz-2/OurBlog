/**
 * @jest-environment node
 */
import { POST } from '@/app/api/newsletter/subscribe/route'
import { createRequest } from 'node-mocks-http'

// Mock DB
jest.mock('@repo/db', () => ({
    db: {
        subscriber: {
            findFirst: jest.fn().mockResolvedValue(null),
            create: jest.fn().mockResolvedValue({ id: 'sub_1', email: 'test@example.com', status: 'SUBSCRIBED' }),
            update: jest.fn(),
        }
    }
}))

// Mock Resend
jest.mock('resend', () => {
    return {
        Resend: jest.fn().mockImplementation(() => ({
            emails: {
                send: jest.fn().mockResolvedValue({ id: 'email_1' })
            }
        }))
    }
})

describe('Newsletter API', () => {
    it('subscribes a new user', async () => {
        const req = createRequest({
            method: 'POST',
            url: 'http://localhost:3000/api/newsletter/subscribe',
            body: {
                email: "test@example.com"
            }
        })
        req.json = async () => req.body

        const res = await POST(req as any)
        const data = await res.json()
        
        expect(res.status).toBe(200)
        expect(data.email).toBe('test@example.com')
        expect(data.status).toBe('SUBSCRIBED')
    })
})
