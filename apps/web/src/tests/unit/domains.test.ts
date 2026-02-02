import { verifyDomain } from '@/lib/domains'

// Mocking the dns module since it's used in the function and not available in JSDOM usually,
// or we just rely on the implementation's mock mode which activates for .mock.com or dev env.
// But we want to test the regex primarily here.

describe('verifyDomain', () => {
    it('validates correct domain format', async () => {
        // Our mock implementation returns valid: true for .mock.com
        const result = await verifyDomain('test.mock.com')
        expect(result.valid).toBe(true)
    })

    it('rejects invalid domain format', async () => {
        const result = await verifyDomain('invalid-domain')
        expect(result.valid).toBe(false)
        expect(result.reason).toBe('Invalid domain format')
    })

    it('rejects protocol prefix', async () => {
        const result = await verifyDomain('https://google.com')
        expect(result.valid).toBe(false)
    })
})
