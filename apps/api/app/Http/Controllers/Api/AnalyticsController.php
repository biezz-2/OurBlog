<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Analytics;
use App\Models\Post;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Carbon\Carbon;

class AnalyticsController extends Controller
{
    /**
     * @OA\Post(
     *     path="/api/analytics/track",
     *     summary="Track page view",
     *     @OA\RequestBody(
     *         required=true,
     *         @OA\JsonContent(
     *             @OA\Property(property="path", type="string"),
     *             @OA\Property(property="post_id", type="string"),
     *             @OA\Property(property="device", type="string"),
     *             @OA\Property(property="browser", type="string")
     *         )
     *     ),
     *     @OA\Response(response=200, description="Page view tracked successfully")
     * )
     */
    public function track(Request $request)
    {
        $validated = $request->validate([
            'post_id' => 'nullable|string',
            'path' => 'required|string',
            'device' => 'nullable|string',
            'browser' => 'nullable|string',
        ]);

        $today = Carbon::today();

        // Get country from IP (simplified - in production use GeoIP library)
        $country = null; // TODO: implement IP geolocation

        $analytics = Analytics::firstOrCreate(
            [
                'post_id' => $validated['post_id'] ?? null,
                'path' => $validated['path'],
                'date' => $today,
            ],
            [
                'views' => 0,
                'unique_visitors' => 0,
                'device' => $validated['device'] ?? null,
                'browser' => $validated['browser'] ?? null,
                'country' => $country,
            ]
        );

        $analytics->increment('views');

        // Check session for unique visitor tracking
        if (!$request->session()->has('visitor_tracked_' . $today->format('Y-m-d'))) {
            $analytics->increment('unique_visitors');
            $request->session()->put('visitor_tracked_' . $today->format('Y-m-d'), true);
        }

        return $this->success(['success' => true]);
    }

    /**
     * @OA\Get(
     *     path="/api/analytics/dashboard",
     *     summary="Get analytics dashboard data",
     *     @OA\Parameter(name="days", in="query", type="integer"),
     *     @OA\Response(response=200, description="Dashboard data retrieved")
     * )
     */
    public function dashboard(Request $request)
    {
        $days = $request->query('days', 30);
        $startDate = Carbon::today()->subDays($days);

        $totalViews = Analytics::where('date', '>=', $startDate)->sum('views');
        $totalVisitors = Analytics::where('date', '>=', $startDate)->sum('unique_visitors');

        $viewsByDay = Analytics::select('date', DB::raw('SUM(views) as views'))
            ->where('date', '>=', $startDate)
            ->groupBy('date')
            ->orderBy('date', 'asc')
            ->get();

        $topPosts = Analytics::select('post_id', DB::raw('SUM(views) as total_views'))
            ->whereNotNull('post_id')
            ->where('date', '>=', $startDate)
            ->groupBy('post_id')
            ->orderBy('total_views', 'desc')
            ->limit(10)
            ->get()
            ->map(function ($item) {
                $post = Post::find($item->post_id);
                return [
                    'post_id' => $item->post_id,
                    'title' => $post ? $post->title : 'Unknown',
                    'slug' => $post ? $post->slug : null,
                    'views' => $item->total_views,
                ];
            });

        return $this->success([
            'total_views' => $totalViews,
            'total_visitors' => $totalVisitors,
            'views_by_day' => $viewsByDay,
            'top_posts' => $topPosts,
        ]);
    }

    /**
     * Get analytics for specific posts
     */
    public function posts(Request $request)
    {
        $start = $request->query('start', Carbon::today()->subDays(30)->toDateString());
        $end = $request->query('end', Carbon::today()->toDateString());
        $postId = $request->query('postId');

        $query = Analytics::whereBetween('date', [$start, $end]);

        if ($postId) {
            $query->where('post_id', $postId);
        }

        $data = $query->orderBy('date', 'desc')->get();

        return $this->success($data);
    }

    /**
     * Get top referrers
     */
    public function referrers(Request $request)
    {
        $days = $request->query('days', 30);

        // This is simplified - in production you'd track referrers separately
        return $this->error('Referrer tracking to be implemented with enhanced analytics', 'NOT_IMPLEMENTED', 501);
    }

    /**
     * Get search queries analytics
     */
    public function searchQueries(Request $request)
    {
        $days = $request->query('days', 30);
        $startDate = Carbon::today()->subDays($days);

        $queries = DB::table('search_queries')
            ->select('query', DB::raw('COUNT(*) as count'), DB::raw('AVG(results_count) as avg_results'))
            ->where('created_at', '>=', $startDate)
            ->groupBy('query')
            ->orderBy('count', 'desc')
            ->limit(50)
            ->get();

        return $this->success($queries);
    }
}
