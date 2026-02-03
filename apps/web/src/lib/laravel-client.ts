import axios from 'axios';

const LARAVEL_API_URL = process.env.LARAVEL_API_URL || 'http://127.0.0.1:8000/api/v1';

/**
 * Server-side client to communicate with the Laravel backend.
 * This should only be used in Next.js API routes or Server Actions/Components.
 */
export const laravelClient = axios.create({
  baseURL: LARAVEL_API_URL,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    // We can add a secret token for server-to-server auth here
    'X-Internal-Secret': process.env.INTERNAL_API_SECRET || '',
  },
});

// Helper to get auth headers for a specific user if needed
export const getLaravelAuthHeaders = (userId: string | number) => ({
  'X-User-Id': String(userId),
});
