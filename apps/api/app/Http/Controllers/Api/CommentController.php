<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Comment;
use App\Models\Post;
use Illuminate\Http\Request;

class CommentController extends Controller
{
    /**
     * Display comments for a post
     */
    public function index($slug, Request $request)
    {
        $orgId = $request->query('orgId');

        $post = Post::where('orgId', $orgId)
            ->where('slug', $slug)
            ->firstOrFail();

        $comments = Comment::where('post_id', $post->id)
            ->approved()
            ->rootComments()
            ->with(['author', 'replies.author', 'replies.replies.author'])
            ->withCount('likes')
            ->orderBy('created_at', 'desc')
            ->paginate(20);

        return response()->json($comments);
    }

    /**
     * Store a new comment
     */
    public function store($slug, Request $request)
    {
        $orgId = $request->query('orgId');

        $post = Post::where('orgId', $orgId)
            ->where('slug', $slug)
            ->firstOrFail();

        $validated = $request->validate([
            'content' => 'required|string|max:5000',
            'parent_id' => 'nullable|exists:comments,id',
            'guest_name' => 'required_without:author_id|string|max:255',
            'guest_email' => 'required_without:author_id|email|max:255',
            'guest_website' => 'nullable|url|max:255',
            'author_id' => 'nullable|exists:users,id',
        ]);

        // Check depth if reply
        if ($validated['parent_id'] ?? null) {
            $parent = Comment::find($validated['parent_id']);
            $depth = 0;
            $current = $parent;
            while ($current && $depth < 3) {
                $current = $current->parent;
                $depth++;
            }
            if ($depth >= 3) {
                return response()->json(['error' => 'Maximum comment depth reached'], 422);
            }
        }

        $comment = Comment::create([
            'post_id' => $post->id,
            'content' => $validated['content'],
            'parent_id' => $validated['parent_id'] ?? null,
            'author_id' => $validated['author_id'] ?? null,
            'guest_name' => $validated['guest_name'] ?? null,
            'guest_email' => $validated['guest_email'] ?? null,
            'guest_website' => $validated['guest_website'] ?? null,
            'status' => 'PENDING', // Auto-moderation will happen here
        ]);

        $comment->load('author');

        return response()->json($comment, 201);
    }

    /**
     * Update a comment
     */
    public function update(Request $request, $id)
    {
        $comment = Comment::findOrFail($id);

        // Check edit time (within 15 minutes)
        if ($comment->created_at->diffInMinutes(now()) > 15) {
            return response()->json(['error' => 'Edit time expired'], 422);
        }

        $validated = $request->validate([
            'content' => 'required|string|max:5000',
        ]);

        $comment->update(['content' => $validated['content']]);

        return response()->json($comment);
    }

    /**
     * Soft delete a comment
     */
    public function destroy($id)
    {
        $comment = Comment::findOrFail($id);
        $comment->delete();

        return response()->json(['message' => 'Comment deleted'], 200);
    }

    /**
     * Like a comment
     */
    public function like(Request $request, $id)
    {
        $comment = Comment::findOrFail($id);
        $userId = $request->user_id; // Should come from auth middleware

        $like = $comment->likes()->where('user_id', $userId)->first();

        if ($like) {
            $like->delete();
            return response()->json(['message' => 'Unliked', 'liked' => false]);
        }

        $comment->likes()->create(['user_id' => $userId]);
        return response()->json(['message' => 'Liked', 'liked' => true]);
    }

    /**
     * Report a comment as spam
     */
    public function report(Request $request, $id)
    {
        $comment = Comment::findOrFail($id);

        $validated = $request->validate([
            'reason' => 'required|string|max:500',
        ]);

        // Here you'd typically create a report record
        // For now, just mark as pending review
        $comment->update(['status' => 'PENDING']);

        return response()->json(['message' => 'Comment reported']);
    }
}
