<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Post;
use App\Models\Like;
use App\Models\Bookmark;
use App\Models\Follow;
use App\Models\Organization;
use App\Models\User;
use Illuminate\Http\Request;

class SocialController extends Controller
{
    /**
     * Like/Unlike a post
     */
    public function likePost(Request $request, $slug)
    {
        $orgId = $request->query('orgId');
        $userId = $request->user_id; // Should come from auth

        $post = Post::where('orgId', $orgId)
            ->where('slug', $slug)
            ->firstOrFail();

        $like = Like::where('user_id', $userId)
            ->where('post_id', $post->id)
            ->first();

        if ($like) {
            $like->delete();
            return response()->json(['message' => 'Unliked', 'liked' => false]);
        }

        Like::create([
            'user_id' => $userId,
            'post_id' => $post->id,
        ]);

        return response()->json(['message' => 'Liked', 'liked' => true]);
    }

    /**
     * Bookmark/Unbookmark a post
     */
    public function bookmarkPost(Request $request, $slug)
    {
        $orgId = $request->query('orgId');
        $userId = $request->user_id;

        $post = Post::where('orgId', $orgId)
            ->where('slug', $slug)
            ->firstOrFail();

        $bookmark = Bookmark::where('user_id', $userId)
            ->where('post_id', $post->id)
            ->first();

        if ($bookmark) {
            $bookmark->delete();
            return response()->json(['message' => 'Unbookmarked', 'bookmarked' => false]);
        }

        $validated = $request->validate([
            'folder' => 'nullable|string|max:255',
        ]);

        Bookmark::create([
            'user_id' => $userId,
            'post_id' => $post->id,
            'folder' => $validated['folder'] ?? null,
        ]);

        return response()->json(['message' => 'Bookmarked', 'bookmarked' => true]);
    }

    /**
     * Follow/Unfollow a blog (organization)
     */
    public function followBlog(Request $request, $slug)
    {
        $userId = $request->user_id;

        $org = Organization::where('slug', $slug)->firstOrFail();

        $follow = Follow::where('follower_id', $userId)
            ->where('blog_id', $org->id)
            ->first();

        if ($follow) {
            $follow->delete();
            return response()->json(['message' => 'Unfollowed', 'following' => false]);
        }

        Follow::create([
            'follower_id' => $userId,
            'blog_id' => $org->id,
        ]);

        return response()->json(['message' => 'Following', 'following' => true]);
    }

    /**
     * Follow/Unfollow an author
     */
    public function followAuthor(Request $request, $authorId)
    {
        $userId = $request->user_id;

        if ($userId == $authorId) {
            return response()->json(['error' => 'Cannot follow yourself'], 422);
        }

        $author = User::findOrFail($authorId);

        $follow = Follow::where('follower_id', $userId)
            ->where('author_id', $authorId)
            ->first();

        if ($follow) {
            $follow->delete();
            return response()->json(['message' => 'Unfollowed', 'following' => false]);
        }

        Follow::create([
            'follower_id' => $userId,
            'author_id' => $authorId,
        ]);

        return response()->json(['message' => 'Following', 'following' => true]);
    }
}
