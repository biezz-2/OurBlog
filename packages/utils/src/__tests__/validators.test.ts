import { isValidEmail, isValidSlug } from '../validators';

describe('validators', () => {
    describe('isValidEmail', () => {
        it('validates email correctly', () => {
            expect(isValidEmail('test@example.com')).toBe(true);
            expect(isValidEmail('invalid-email')).toBe(false);
            expect(isValidEmail('test@sub.example.co.uk')).toBe(true);
        });
    });

    describe('isValidSlug', () => {
        it('validates slugs correctly', () => {
            expect(isValidSlug('my-slug-123')).toBe(true);
            expect(isValidSlug('Invalid Slug')).toBe(false);
            expect(isValidSlug('double--hyphen')).toBe(false);
        });
    });
});
