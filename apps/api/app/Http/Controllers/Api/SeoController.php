<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Post;
use App\Models\Seo;
use App\Models\Category;
use App\Models\User;
use Illuminate\Http\Request;

class SeoController extends Controller
{
    /**
     * Generate XML Sitemap
     */
    public function sitemap()
    {
        $posts = Post::where('status', 'PUBLISHED')
            ->orderBy('updatedAt', 'desc')
            ->get();

        $categories = Category::all();
        $authors = User::all();

        $xml = '<?xml version="1.0" encoding="UTF-8"?>';
        $xml .= '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">';

        // Homepage
        $xml .= '<url>';
        $xml .= '<loc>' . url('/') . '</loc>';
        $xml .= '<changefreq>daily</changefreq>';
        $xml .= '<priority>1.0</priority>';
        $xml .= '</url>';

        // Posts
        foreach ($posts as $post) {
            $xml .= '<url>';
            $xml .= '<loc>' . url('/posts/' . $post->slug) . '</loc>';
            $xml .= '<lastmod>' . $post->updatedAt->toAtomString() . '</lastmod>';
            $xml .= '<changefreq>weekly</changefreq>';
            $xml .= '<priority>0.8</priority>';
            $xml .= '</url>';
        }

        // Categories
        foreach ($categories as $category) {
            $xml .= '<url>';
            $xml .= '<loc>' . url('/category/' . $category->slug) . '</loc>';
            $xml .= '<changefreq>weekly</changefreq>';
            $xml .= '<priority>0.6</priority>';
            $xml .= '</url>';
        }

        // Authors
        foreach ($authors as $author) {
            $xml .= '<url>';
            $xml .= '<loc>' . url('/author/' . $author->id) . '</loc>';
            $xml .= '<changefreq>monthly</changefreq>';
            $xml .= '<priority>0.5</priority>';
            $xml .= '</url>';
        }

        $xml .= '</urlset>';

        return response($xml, 200)->header('Content-Type', 'application/xml');
    }

    /**
     * Generate robots.txt
     */
    public function robots()
    {
        $content = "User-agent: *\n";
        $content .= "Allow: /\n";
        $content .= "Disallow: /admin/\n";
        $content .= "Disallow: /api/\n\n";
        $content .= "Sitemap: " . url('/api/v1/seo/sitemap.xml') . "\n";

        return response($content, 200)->header('Content-Type', 'text/plain');
    }

    /**
     * Generate RSS Feed
     */
    public function rss(Request $request)
    {
        $orgId = $request->query('orgId');

        $posts = Post::where('orgId', $orgId)
            ->where('status', 'PUBLISHED')
            ->orderBy('publishedAt', 'desc')
            ->limit(20)
            ->get();

        $xml = '<?xml version="1.0" encoding="UTF-8"?>';
        $xml .= '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">';
        $xml .= '<channel>';
        $xml .= '<title>Blog Feed</title>';
        $xml .= '<link>' . url('/') . '</link>';
        $xml .= '<description>Latest blog posts</description>';
        $xml .= '<language>en-us</language>';
        $xml .= '<atom:link href="' . url('/api/v1/seo/rss.xml') . '" rel="self" type="application/rss+xml" />';

        foreach ($posts as $post) {
            $xml .= '<item>';
            $xml .= '<title><![CDATA[' . $post->title . ']]></title>';
            $xml .= '<link>' . url('/posts/' . $post->slug) . '</link>';
            $xml .= '<description><![CDATA[' . ($post->excerpt ?? '') . ']]></description>';
            $xml .= '<pubDate>' . $post->publishedAt->toRssString() . '</pubDate>';
            $xml .= '<guid isPermaLink="false">' . $post->id . '</guid>';
            $xml .= '</item>';
        }

        $xml .= '</channel>';
        $xml .= '</rss>';

        return response($xml, 200)->header('Content-Type', 'application/rss+xml');
    }

    /**
     * Generate JSON Feed
     */
    public function feed(Request $request)
    {
        $orgId = $request->query('orgId');

        $posts = Post::where('orgId', $orgId)
            ->where('status', 'PUBLISHED')
            ->orderBy('publishedAt', 'desc')
            ->limit(20)
            ->get();

        $feed = [
            'version' => 'https://jsonfeed.org/version/1.1',
            'title' => 'Blog Feed',
            'home_page_url' => url('/'),
            'feed_url' => url('/api/v1/seo/feed.json'),
            'items' => []
        ];

        foreach ($posts as $post) {
            $feed['items'][] = [
                'id' => $post->id,
                'url' => url('/posts/' . $post->slug),
                'title' => $post->title,
                'content_html' => $post->content ?? '',
                'summary' => $post->excerpt ?? '',
                'date_published' => $post->publishedAt->toAtomString(),
            ];
        }

        return $this->success($feed);
    }

    /**
     * Get SEO metadata for a post
     */
    public function getMetadata(Request $request)
    {
        $postId = $request->query('postId');

        $seo = Seo::where('post_id', $postId)->first();

        if (!$seo) {
            return $this->notFound('SEO metadata');
        }

        return $this->success($seo);
    }

    /**
     * Update or create SEO metadata
     */
    public function updateMetadata(Request $request)
    {
        $validated = $request->validate([
            'post_id' => 'required|string',
            'meta_title' => 'nullable|string|max:60',
            'meta_description' => 'nullable|string|max:160',
            'canonical_url' => 'nullable|url',
            'robots' => 'nullable|string',
            'og_image' => 'nullable|url',
            'schema_json' => 'nullable|array',
        ]);

        $seo = Seo::updateOrCreate(
            ['post_id' => $validated['post_id']],
            $validated
        );

        return $this->success($seo);
    }
}
