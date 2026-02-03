/**
 * API Client Utilities
 * Helper functions for making API calls with standardized error handling
 */

import type { ApiResponse, ApiErrorResponse, PaginatedResponse } from '@blogspace/types';

export interface FetchOptions extends RequestInit {
  token?: string;
}

/**
 * Type guard to check if response is an error
 */
export function isApiError(response: any): response is ApiErrorResponse {
  return response.success === false && 'error' in response;
}

/**
 * Type guard to check if response is paginated
 */
export function isPaginatedResponse<T>(response: any): response is PaginatedResponse<T> {
  return response.success === true && 'meta' in response && Array.isArray(response.data);
}

/**
 * API Client for making standardized requests
 */
export class ApiClient {
  private baseUrl: string;
  private defaultToken?: string;

  constructor(baseUrl: string, defaultToken?: string) {
    this.baseUrl = baseUrl;
    this.defaultToken = defaultToken;
  }

  private async request<T>(
    endpoint: string,
    options: FetchOptions = {}
  ): Promise<ApiResponse<T> | PaginatedResponse<T>> {
    const { token, ...fetchOptions } = options;
    const authToken = token || this.defaultToken;

    const headers = new Headers(fetchOptions.headers);
    headers.set('Content-Type', 'application/json');
    
    if (authToken) {
      headers.set('Authorization', `Bearer ${authToken}`);
    }

    const response = await fetch(`${this.baseUrl}${endpoint}`, {
      ...fetchOptions,
      headers,
    });

    const data = await response.json();

    if (isApiError(data)) {
      throw new ApiError(data.error.message, data.error.code, response.status);
    }

    return data;
  }

  async get<T>(endpoint: string, options?: FetchOptions): Promise<ApiResponse<T> | PaginatedResponse<T>> {
    return this.request<T>(endpoint, { ...options, method: 'GET' });
  }

  async post<T>(endpoint: string, body: any, options?: FetchOptions): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, {
      ...options,
      method: 'POST',
      body: JSON.stringify(body),
    }) as Promise<ApiResponse<T>>;
  }

  async put<T>(endpoint: string, body: any, options?: FetchOptions): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, {
      ...options,
      method: 'PUT',
      body: JSON.stringify(body),
    }) as Promise<ApiResponse<T>>;
  }

  async delete<T>(endpoint: string, options?: FetchOptions): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, { ...options, method: 'DELETE' }) as Promise<ApiResponse<T>>;
  }
}

/**
 * Custom API Error class
 */
export class ApiError extends Error {
  constructor(
    message: string,
    public code: string,
    public statusCode: number
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

/**
 * Helper to build query string from params
 */
export function buildQueryString(params: Record<string, any>): string {
  const searchParams = new URLSearchParams();
  
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null) {
      searchParams.append(key, String(value));
    }
  });

  const queryString = searchParams.toString();
  return queryString ? `?${queryString}` : '';
}
