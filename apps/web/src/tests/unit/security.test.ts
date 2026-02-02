import { detectSpam } from '@/lib/security'

describe('Security: Spam Detection', () => {
    it('detects banned keywords', () => {
        expect(detectSpam('Check out this free crypto!')).toBe(true)
        expect(detectSpam('Welcome to the casino')).toBe(true)
    })

    it('allows normal content', () => {
        expect(detectSpam('This is a great post about React.')).toBe(false)
        expect(detectSpam('I learned a lot, thanks!')).toBe(false)
    })

    it('is case insensitive', () => {
        expect(detectSpam('CRYPTO is future')).toBe(true)
    })
})
