<?php

namespace App\Http\Controllers\Api\V1;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class UserController
{
    /**
     * Get current user profile
     */
    public function me(Request $request)
    {
        return response()->json([
            'success' => true,
            'user' => $request->user()->load(['roles.permissions', 'followers', 'following']),
        ]);
    }

    /**
     * Update current user profile
     */
    public function updateProfile(Request $request)
    {
        $user = $request->user();

        $validated = $request->validate([
            'name' => 'sometimes|string|max:255',
            'username' => 'sometimes|string|max:255|unique:users,username,' . $user->id,
            'displayName' => 'nullable|string|max:255',
            'bio' => 'nullable|string|max:1000',
            'website' => 'nullable|url|max:255',
            'location' => 'nullable|string|max:255',
            'social_links' => 'nullable|array',
            'avatar_url' => 'nullable|url|max:255',
        ]);

        $user->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'Profile updated successfully',
            'user' => $user,
        ]);
    }

    /**
     * Get user's posts
     */
    public function getUserPosts(Request $request, $id)
    {
        $user = User::findOrFail($id);
        $posts = $user->posts()->with(['comments', 'categories'])->paginate(10);

        return response()->json([
            'success' => true,
            'posts' => $posts,
        ]);
    }

    /**
     * Follow a user
     */
    public function follow(Request $request, $id)
    {
        $userToFollow = User::findOrFail($id);
        $currentUser = $request->user();

        if ($currentUser->id === $userToFollow->id) {
            return response()->json([
                'success' => false,
                'message' => 'You cannot follow yourself',
            ], 400);
        }

        if ($currentUser->following()->where('following_id', $userToFollow->id)->exists()) {
            return response()->json([
                'success' => false,
                'message' => 'You are already following this user',
            ], 400);
        }

        $currentUser->following()->attach($userToFollow->id);

        return response()->json([
            'success' => true,
            'message' => 'User followed successfully',
        ]);
    }

    /**
     * Unfollow a user
     */
    public function unfollow(Request $request, $id)
    {
        $userToUnfollow = User::findOrFail($id);
        $currentUser = $request->user();

        $currentUser->following()->detach($userToUnfollow->id);

        return response()->json([
            'success' => true,
            'message' => 'User unfollowed successfully',
        ]);
    }

    /**
     * Admin: Get all users
     */
    public function index(Request $request)
    {
        $users = User::with(['roles'])->paginate(20);

        return response()->json([
            'success' => true,
            'users' => $users,
        ]);
    }

    /**
     * Admin: Update user role
     */
    public function updateRole(Request $request, $id)
    {
        $user = User::findOrFail($id);

        $validated = $request->validate([
            'role' => 'required|string|in:SUPER_ADMIN,ADMIN,EDITOR,AUTHOR,CONTRIBUTOR,SUBSCRIBER',
        ]);

        // Remove all roles and assign new one
        $user->roles()->detach();
        $user->assignRole($validated['role']);

        return response()->json([
            'success' => true,
            'message' => 'User role updated successfully',
            'user' => $user->load('roles'),
        ]);
    }

    /**
     * Admin: Delete user (soft delete)
     */
    public function destroy($id)
    {
        $user = User::findOrFail($id);
        $user->delete();

        return response()->json([
            'success' => true,
            'message' => 'User deleted successfully',
        ]);
    }
}
