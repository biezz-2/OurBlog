import { cn } from '@/lib/utils'

describe('cn utility', () => {
    it('merges class names correctly', () => {
        const result = cn('text-red-500', 'bg-blue-500')
        expect(result).toBe('text-red-500 bg-blue-500')
    })

    it('resolves tailwind conflicts', () => {
        // p-4 should overwrite p-2
        const result = cn('p-2', 'p-4')
        expect(result).toBe('p-4')
    })

    it('handles conditional classes', () => {
        const condition = true
        const result = cn('text-red-500', condition && 'bg-blue-500', false && 'hidden')
        expect(result).toBe('text-red-500 bg-blue-500')
    })
})
