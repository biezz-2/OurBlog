import { slugify, truncate, readingTime } from '../string-utils';

describe('string-utils', () => {
    describe('slugify', () => {
        it('converts text to url-friendly slug', () => {
            expect(slugify('Hello World')).toBe('hello-world');
            expect(slugify('This is a test!!')).toBe('this-is-a-test');
            expect(slugify('  Trim Space  ')).toBe('trim-space');
        });
    });

    describe('truncate', () => {
        it('truncates text to specified length', () => {
            expect(truncate('Hello World', 5)).toBe('He...');
            expect(truncate('Short', 10)).toBe('Short');
        });
    });

    describe('readingTime', () => {
        it('estimates reading time correctly', () => {
            const shortText = 'One two three four five';
            expect(readingTime(shortText, 200)).toBe(1);
            
            const longText = Array(400).fill('word').join(' ');
            expect(readingTime(longText, 200)).toBe(2);
        });
    });
});
