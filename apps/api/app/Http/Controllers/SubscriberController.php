<?php

namespace App\Http\Controllers;

use App\Models\Subscriber;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class SubscriberController extends Controller
{
    /**
     * Subscribe to newsletter (Public)
     */
    public function subscribe(Request $request)
    {
        $validated = $request->validate([
            'email' => 'required|email|unique:subscribers,email',
            'name' => 'nullable|string|max:255',
            'preferences' => 'nullable|array',
        ]);

        // Generate confirmation token
        $token = Str::random(64);

        $subscriber = Subscriber::create([
            'email' => $validated['email'],
            'name' => $validated['name'] ?? null,
            'preferences' => $validated['preferences'] ?? [],
            'status' => 'UNCONFIRMED',
            'confirmation_token' => $token,
        ]);

        // TODO: Send confirmation email with token
        // In production, use queue: SendConfirmationEmail::dispatch($subscriber);

        return $this->created([
            'message' => 'Subscription initiated. Please check your email to confirm.',
            'confirmation_url' => url("/api/v1/subscribe/confirm/{$token}"), // For testing
        ]);
    }

    /**
     * Confirm subscription (Public)
     */
    public function confirm($token)
    {
        $subscriber = Subscriber::where('confirmation_token', $token)->first();

        if (!$subscriber) {
            return $this->error('Invalid confirmation token', 'INVALID_TOKEN', 404);
        }

        if ($subscriber->status === 'ACTIVE') {
            return $this->success(['message' => 'Email already confirmed']);
        }

        $subscriber->update([
            'status' => 'ACTIVE',
            'confirmed_at' => now(),
            'confirmation_token' => null,
        ]);

        return $this->success(['message' => 'Email confirmed successfully!']);
    }

    /**
     * Unsubscribe from newsletter (Public)
     */
    public function unsubscribe(Request $request)
    {
        $validated = $request->validate([
            'email' => 'required|email',
        ]);

        $subscriber = Subscriber::where('email', $validated['email'])->first();

        if (!$subscriber) {
            return $this->notFound('Email');
        }

        $subscriber->update(['status' => 'UNSUBSCRIBED']);

        return $this->success(['message' => 'Successfully unsubscribed']);
    }

    /**
     * Get all subscribers (Admin)
     */
    public function index(Request $request)
    {
        $query = Subscriber::query();

        // Filter by status if provided
        if ($request->has('status')) {
            $query->where('status', $request->status);
        }

        $subscribers = $query->orderBy('created_at', 'desc')->get();

        return $this->success([
            'total' => $subscribers->count(),
            'active' => Subscriber::where('status', 'ACTIVE')->count(),
            'subscribers' => $subscribers,
        ]);
    }
}
