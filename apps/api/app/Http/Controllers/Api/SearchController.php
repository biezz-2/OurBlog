<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Post;
use App\Models\SearchQuery;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class SearchController extends Controller
{
    /**
     * Search posts with filters
     */
    public function search(Request $request)
    {
        $query = $request->query('q', '');
        $category = $request->query('category');
        $author = $request->query('author');
        $orgId = $request->query('orgId');
        $page = $request->query('page', 1);
        $perPage = 10;

        $posts = Post::where('orgId', $orgId)
            ->where('status', 'PUBLISHED');

        // Full-text search on title and content
        if ($query) {
            $posts->where(function ($q) use ($query) {
                $q->where('title', 'ILIKE', "%{$query}%")
                    ->orWhere('excerpt', 'ILIKE', "%{$query}%");
            });
        }

        // Category filter
        if ($category) {
            $posts->whereHas('categories', function ($q) use ($category) {
                $q->where('slug', $category);
            });
        }

        // Author filter
        if ($author) {
            $posts->where('authorId', $author);
        }

        $total = $posts->count();
        $results = $posts->orderBy('publishedAt', 'desc')
            ->skip(($page - 1) * $perPage)
            ->take($perPage)
            ->get();

        // Log search query
        if ($query) {
            SearchQuery::create([
                'query' => $query,
                'results_count' => $total,
            ]);
        }

        return $this->paginated(
            $results,
            $total,
            (int) $page,
            $perPage
        );
    }

    /**
     * Get search suggestions (autocomplete)
     */
    public function suggestions(Request $request)
    {
        $query = $request->query('q', '');
        $orgId = $request->query('orgId');

        if (strlen($query) < 2) {
            return response()->json([]);
        }

        $suggestions = Post::where('orgId', $orgId)
            ->where('status', 'PUBLISHED')
            ->where('title', 'ILIKE', "%{$query}%")
            ->orderBy('publishedAt', 'desc')
            ->limit(5)
            ->get(['id', 'title', 'slug']);

        return $this->success($suggestions);
    }

    /**
     * Track clicked post from search results
     */
    public function trackClick(Request $request)
    {
        $validated = $request->validate([
            'query' => 'required|string',
            'post_id' => 'required|string',
        ]);

        SearchQuery::create([
            'query' => $validated['query'],
            'clicked_post_id' => $validated['post_id'],
            'results_count' => 1,
        ]);

        return $this->success(['success' => true]);
    }
}
