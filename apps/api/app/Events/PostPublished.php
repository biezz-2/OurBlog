<?php

namespace App\Events;

use App\Models\Post;
use App\Models\User;
use Illuminate\Broadcasting\Channel;
use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Broadcasting\PresenceChannel;
use Illuminate\Broadcasting\PrivateChannel;
use Illuminate\Contracts\Broadcasting\ShouldBroadcast;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class PostPublished implements ShouldBroadcast
{
    use Dispatchable, InteractsWithSockets, SerializesModels;

    public $post;
    public $author;
    public $orgId;

    /**
     * Create a new event instance.
     */
    public function __construct(Post $post, User $author, string $orgId)
    {
        $this->post = $post;
        $this->author = $author;
        $this->orgId = $orgId;
    }

    /**
     * Get the channels the event should broadcast on.
     *
     * @return array<int, \Illuminate\Broadcasting\Channel>
     */
    public function broadcastOn(): array
    {
        return [
            new Channel('posts'),
            new PrivateChannel('org.' . $this->orgId),
        ];
    }

    /**
     * The event's broadcast name.
     */
    public function broadcastAs(): string
    {
        return 'post.published';
    }

    /**
     * Get the data to broadcast.
     *
     * @return array<string, mixed>
     */
    public function broadcastWith(): array
    {
        return [
            'eventId' => (string) \Illuminate\Support\Str::uuid(),
            'timestamp' => now()->toIso8601String(),
            'version' => '1.0',
            'data' => [
                'post' => [
                    'id' => $this->post->id,
                    'title' => $this->post->title,
                    'slug' => $this->post->slug,
                    'status' => $this->post->status,
                    'author_id' => $this->post->author_id,
                    'org_id' => $this->post->org_id,
                    'published_at' => $this->post->published_at,
                ],
                'author' => [
                    'id' => $this->author->id,
                    'name' => $this->author->name,
                    'email' => $this->author->email,
                ],
                'orgId' => $this->orgId,
            ],
        ];
    }
}
