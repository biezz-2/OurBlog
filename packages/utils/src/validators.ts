/**
 * Validation Utilities
 * Helpers for validating API responses and data
 */

import type { ApiResponse, PaginatedResponse, PaginationMeta } from '@blogspace/types';

/**
 * Validate pagination metadata
 */
export function validatePaginationMeta(meta: any): meta is PaginationMeta {
  return (
    typeof meta === 'object' &&
    typeof meta.page === 'number' &&
    typeof meta.limit === 'number' &&
    typeof meta.total === 'number' &&
    typeof meta.totalPages === 'number' &&
    meta.page > 0 &&
    meta.limit > 0 &&
    meta.total >= 0 &&
    meta.totalPages >= 0
  );
}

/**
 * Validate API success response structure
 */
export function validateApiResponse<T>(response: any): response is ApiResponse<T> {
  return (
    typeof response === 'object' &&
    response.success === true &&
    'data' in response
  );
}

/**
 * Validate paginated response structure
 */
export function validatePaginatedResponse<T>(response: any): response is PaginatedResponse<T> {
  return (
    validateApiResponse(response) &&
    Array.isArray(response.data) &&
    'meta' in response &&
    validatePaginationMeta(response.meta)
  );
}

/**
 * Email validation
 */
export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/**
 * Slug validation (lowercase alphanumeric with hyphens)
 */
export function isValidSlug(slug: string): boolean {
  const slugRegex = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
  return slugRegex.test(slug);
}

/**
 * URL validation
 */
export function isValidUrl(url: string): boolean {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
}
