<?php

namespace App\Http\Controllers;

use App\Http\Traits\ApiResponse;

/**
 * @OA\Info(
 *     title="BlogSpace API",
 *     version="1.0.0",
 *     description="API Documentation for the BlogSpace platform",
 *     @OA\Contact(
 *         email="support@blogspace.com"
 *     )
 * )
 * 
 * @OA\Server(
 *     url=L5_SWAGGER_CONST_HOST,
 *     description="API Server"
 * )
 */
abstract class Controller
{
    use ApiResponse;
}
