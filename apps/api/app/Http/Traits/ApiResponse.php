<?php

namespace App\Http\Traits;

use Illuminate\Http\JsonResponse;

/**
 * API Response Trait
 * 
 * Provides standardized JSON response methods for all API controllers
 * Following BlogSpace platform API contract:
 * - Success: { success: true, data: any, message?: string }
 * - Error: { success: false, error: { code, message } }
 * - Paginated: { success: true, data: [], meta: { page, limit, total, totalPages } }
 */
trait ApiResponse
{
    /**
     * Return a success response
     *
     * @param mixed $data The response data
     * @param string|null $message Optional success message
     * @param int $statusCode HTTP status code (default: 200)
     * @return JsonResponse
     */
    protected function success($data, ?string $message = null, int $statusCode = 200): JsonResponse
    {
        $response = [
            'success' => true,
            'data' => $data,
        ];

        if ($message !== null) {
            $response['message'] = $message;
        }

        return response()->json($response, $statusCode);
    }

    /**
     * Return an error response
     *
     * @param string $message Error message
     * @param string $code Error code constant
     * @param int $statusCode HTTP status code (default: 400)
     * @param array|null $details Optional additional error details
     * @return JsonResponse
     */
    protected function error(string $message, string $code, int $statusCode = 400, ?array $details = null): JsonResponse
    {
        $error = [
            'code' => $code,
            'message' => $message,
        ];

        if ($details !== null) {
            $error['details'] = $details;
        }

        return response()->json([
            'success' => false,
            'error' => $error,
        ], $statusCode);
    }

    /**
     * Return a paginated response
     *
     * @param array|\Illuminate\Support\Collection $data The paginated data
     * @param int $total Total number of items
     * @param int $page Current page number
     * @param int $limit Items per page
     * @return JsonResponse
     */
    protected function paginated($data, int $total, int $page, int $limit): JsonResponse
    {
        $totalPages = $limit > 0 ? (int) ceil($total / $limit) : 0;

        return response()->json([
            'success' => true,
            'data' => $data,
            'meta' => [
                'page' => $page,
                'limit' => $limit,
                'total' => $total,
                'totalPages' => $totalPages,
            ],
        ], 200);
    }

    /**
     * Return a created response (HTTP 201)
     *
     * @param mixed $data The created resource data
     * @param string|null $message Optional success message
     * @return JsonResponse
     */
    protected function created($data, ?string $message = null): JsonResponse
    {
        return $this->success($data, $message, 201);
    }

    /**
     * Return a not found error (HTTP 404)
     *
     * @param string $resource The resource that was not found
     * @return JsonResponse
     */
    protected function notFound(string $resource = 'Resource'): JsonResponse
    {
        return $this->error(
            "{$resource} not found",
            'NOT_FOUND',
            404
        );
    }

    /**
     * Return an unauthorized error (HTTP 401)
     *
     * @param string $message Error message
     * @return JsonResponse
     */
    protected function unauthorized(string $message = 'Unauthorized'): JsonResponse
    {
        return $this->error($message, 'UNAUTHORIZED', 401);
    }

    /**
     * Return a forbidden error (HTTP 403)
     *
     * @param string $message Error message
     * @return JsonResponse
     */
    protected function forbidden(string $message = 'Forbidden'): JsonResponse
    {
        return $this->error($message, 'FORBIDDEN', 403);
    }

    /**
     * Return a validation error (HTTP 400)
     *
     * @param string $message Error message
     * @param array|null $errors Validation errors
     * @return JsonResponse
     */
    protected function validationError(string $message = 'Validation failed', ?array $errors = null): JsonResponse
    {
        return $this->error($message, 'VALIDATION_ERROR', 400, $errors);
    }
}
