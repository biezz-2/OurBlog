<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Models\Organization;
use App\Models\SiteConfig;
use App\Models\Post;
use App\Http\Controllers\AdController;
use App\Http\Controllers\SubscriberController;
use App\Http\Controllers\NewsletterController;
use App\Http\Controllers\Api\CommentController;
use App\Http\Controllers\Api\SocialController;
use App\Http\Controllers\Api\NotificationController;

use App\Http\Controllers\Api\V1\AuthController;
use App\Http\Controllers\Api\V1\TwoFactorAuthController;
use App\Http\Controllers\Api\V1\PasswordResetController;
use App\Http\Controllers\Api\V1\MagicLinkController;
use App\Http\Controllers\Api\V1\EmailVerificationController;

Route::get('/site', function (Request $request) {
    $domain = $request->query('domain');

    $site = SiteConfig::where('subdomain', $domain)
        ->orWhere('customDomain', $domain)
        ->first();

    if (!$site) {
        return response()->json(['error' => 'Site not found'], 404);
    }

    return response()->json($site);
});

Route::get('/posts', function (Request $request) {
    $orgId = $request->query('orgId');

    $posts = Post::where('orgId', $orgId)
        ->where('status', 'PUBLISHED')
        ->orderBy('createdAt', 'desc')
        ->get();

    return response()->json($posts);
});

Route::get('/post/{slug}', function ($slug, Request $request) {
    $orgId = $request->query('orgId');

    $post = Post::where('orgId', $orgId)
        ->where('slug', $slug)
        ->first();

    if (!$post) {
        return response()->json(['error' => 'Post not found'], 404);
    }

    return response()->json($post);
});

// Comment Routes
Route::prefix('v1')->group(function () {
    // Comments
    Route::get('/posts/{slug}/comments', [CommentController::class, 'index']);
    Route::post('/posts/{slug}/comments', [CommentController::class, 'store']);
    Route::put('/comments/{id}', [CommentController::class, 'update']);
    Route::delete('/comments/{id}', [CommentController::class, 'destroy']);
    Route::post('/comments/{id}/like', [CommentController::class, 'like']);
    Route::post('/comments/{id}/report', [CommentController::class, 'report']);

    // Social Features
    Route::post('/posts/{slug}/like', [SocialController::class, 'likePost']);
    Route::post('/posts/{slug}/bookmark', [SocialController::class, 'bookmarkPost']);
    Route::post('/blogs/{slug}/follow', [SocialController::class, 'followBlog']);
    Route::post('/authors/{authorId}/follow', [SocialController::class, 'followAuthor']);

    // Notifications
    Route::get('/notifications', [NotificationController::class, 'index']);
    Route::get('/notifications/unread/count', [NotificationController::class, 'unreadCount']);
    Route::put('/notifications/{id}/read', [NotificationController::class, 'markAsRead']);
    Route::put('/notifications/read-all', [NotificationController::class, 'markAllAsRead']);
});

// SEO Routes
use App\Http\Controllers\Api\SeoController;
Route::get('/seo/sitemap.xml', [SeoController::class, 'sitemap']);
Route::get('/seo/robots.txt', [SeoController::class, 'robots']);
Route::get('/seo/rss.xml', [SeoController::class, 'rss']);
Route::get('/seo/feed.json', [SeoController::class, 'feed']);
Route::get('/seo/metadata', [SeoController::class, 'getMetadata']);
Route::post('/seo/metadata', [SeoController::class, 'updateMetadata']);

// Search Routes
use App\Http\Controllers\Api\SearchController;
Route::get('/search', [SearchController::class, 'search']);
Route::get('/search/suggestions', [SearchController::class, 'suggestions']);
Route::post('/search/track-click', [SearchController::class, 'trackClick']);

// Analytics Routes
use App\Http\Controllers\Api\AnalyticsController;
Route::post('/analytics/track', [AnalyticsController::class, 'track']);
Route::get('/admin/analytics/dashboard', [AnalyticsController::class, 'dashboard']);
Route::get('/admin/analytics/posts', [AnalyticsController::class, 'posts']);
Route::get('/admin/analytics/referrers', [AnalyticsController::class, 'referrers']);
Route::get('/admin/analytics/search-queries', [AnalyticsController::class, 'searchQueries']);

// Redirect Routes
use App\Http\Controllers\Api\RedirectController;
Route::get('/admin/redirects', [RedirectController::class, 'index']);
Route::post('/admin/redirects', [RedirectController::class, 'store']);
Route::put('/admin/redirects/{id}', [RedirectController::class, 'update']);
Route::delete('/admin/redirects/{id}', [RedirectController::class, 'destroy']);
Route::get('/redirects/check', [RedirectController::class, 'check']);


// ============================================
// PUBLIC API ROUTES (v1)
// ============================================

// Auth - Public
Route::prefix('v1/auth')->group(function () {
    Route::post('login', [AuthController::class, 'login']);
    Route::post('register', [AuthController::class, 'register']);
});

// Advertising - Public
Route::prefix('v1')->group(function () {
    Route::get('/ads/zones/{zone}', [AdController::class, 'getForZone']);
    Route::post('/ads/{id}/click', [AdController::class, 'recordClick']);
});

// Newsletter - Public
Route::prefix('v1')->group(function () {
    Route::post('/subscribe', [SubscriberController::class, 'subscribe']);
    Route::post('/unsubscribe', [SubscriberController::class, 'unsubscribe']);
    Route::get('/subscribe/confirm/{token}', [SubscriberController::class, 'confirm']);
});

// ============================================
// ADMIN API ROUTES (v1)
// ============================================

Route::prefix('v1/admin')->group(function () {
    // Ads Management
    Route::get('/ads', [AdController::class, 'index']);
    Route::post('/ads', [AdController::class, 'store']);
    Route::get('/ads/stats', [AdController::class, 'stats']);

    // Subscribers Management
    Route::get('/subscribers', [SubscriberController::class, 'index']);

    // Newsletter Management
    Route::get('/newsletters', [NewsletterController::class, 'index']);
    Route::post('/newsletters', [NewsletterController::class, 'store']);
    Route::post('/newsletters/{id}/send', [NewsletterController::class, 'send']);
});

// ============================================
// THEME, WIDGET, SETTINGS API (v1)
// ============================================

Route::prefix('v1')->group(function () {
    // Themes
    Route::apiResource('themes', App\Http\Controllers\Api\V1\ThemeController::class);
    Route::post('themes/{slug}/activate', [App\Http\Controllers\Api\V1\ThemeController::class, 'activate']);

    // Widgets
    Route::apiResource('widgets', App\Http\Controllers\Api\V1\WidgetController::class);
    Route::post('widgets/reorder', [App\Http\Controllers\Api\V1\WidgetController::class, 'reorder']);

    // Protected authentication endpoints (require Sanctum auth)
    Route::middleware('auth:sanctum')->group(function () {
        Route::post('/auth/logout', [AuthController::class, 'logout']);
        Route::post('/auth/refresh', [AuthController::class, 'refresh']);
        Route::get('/auth/me', [AuthController::class, 'me']);

        // 2FA protected endpoints
        Route::post('/auth/2fa/setup', [TwoFactorAuthController::class, 'setup']);
        Route::post('/auth/2fa/verify', [TwoFactorAuthController::class, 'verify']);
        Route::post('/auth/2fa/disable', [TwoFactorAuthController::class, 'disable']);
        Route::post('/auth/2fa/recovery-codes', [TwoFactorAuthController::class, 'regenerateRecoveryCodes']);
    });

    // 2FA public endpoints (during login)
    Route::post('/auth/2fa/verify-login', [TwoFactorAuthController::class, 'verifyLogin']);
    Route::post('/auth/2fa/recovery-code', [TwoFactorAuthController::class, 'useRecoveryCode']);

    // Password Reset
    Route::post('/auth/forgot-password', [PasswordResetController::class, 'forgotPassword']);
    Route::post('/auth/reset-password', [PasswordResetController::class, 'resetPassword']);

    // Magic Link
    Route::post('/auth/magic-link', [MagicLinkController::class, 'sendMagicLink']);
    Route::post('/auth/magic-link/login', [MagicLinkController::class, 'login']);

    // Email Verification (Public callback)
    Route::get('/auth/verify-email/{id}/{hash}', [EmailVerificationController::class, 'verify'])
        ->name('verification.verify');

    // Settings
    Route::get('settings', [App\Http\Controllers\Api\V1\SettingController::class, 'index']);
    Route::get('settings/{key}', [App\Http\Controllers\Api\V1\SettingController::class, 'show']);
    Route::post('settings', [App\Http\Controllers\Api\V1\SettingController::class, 'updateBatch']);
    Route::delete('settings/{key}', [App\Http\Controllers\Api\V1\SettingController::class, 'destroy']);
});

// User protected routes
Route::middleware('auth:sanctum')->group(function () {
    Route::post('/api/v1/auth/verify-email/send', [EmailVerificationController::class, 'sendVerificationEmail']);
});
