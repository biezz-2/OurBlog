<?php

namespace App\Events;

use App\Models\Comment;
use App\Models\Post;
use App\Models\User;
use Illuminate\Broadcasting\Channel;
use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Broadcasting\PresenceChannel;
use Illuminate\Broadcasting\PrivateChannel;
use Illuminate\Contracts\Broadcasting\ShouldBroadcast;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class CommentPosted implements ShouldBroadcast
{
    use Dispatchable, InteractsWithSockets, SerializesModels;

    public $comment;
    public $post;
    public $author;

    /**
     * Create a new event instance.
     */
    public function __construct(Comment $comment, Post $post, User $author)
    {
        $this->comment = $comment;
        $this->post = $post;
        $this->author = $author;
    }

    /**
     * Get the channels the event should broadcast on.
     *
     * @return array<int, \Illuminate\Broadcasting\Channel>
     */
    public function broadcastOn(): array
    {
        return [
            new Channel('posts.' . $this->post->id . '.comments'),
            new PrivateChannel('author.' . $this->post->author_id),
        ];
    }

    /**
     * The event's broadcast name.
     */
    public function broadcastAs(): string
    {
        return 'comment.posted';
    }

    /**
     * Get the data to broadcast.
     */
    public function broadcastWith(): array
    {
        return [
            'eventId' => (string) \Illuminate\Support\Str::uuid(),
            'timestamp' => now()->toIso8601String(),
            'version' => '1.0',
            'data' => [
                'comment' => [
                    'id' => $this->comment->id,
                    'post_id' => $this->comment->post_id,
                    'author_id' => $this->comment->author_id,
                    'content' => $this->comment->content,
                    'created_at' => $this->comment->created_at,
                ],
                'post' => [
                    'id' => $this->post->id,
                    'title' => $this->post->title,
                    'slug' => $this->post->slug,
                    'author_id' => $this->post->author_id,
                ],
                'author' => [
                    'id' => $this->author->id,
                    'name' => $this->author->name,
                    'email' => $this->author->email,
                ],
            ],
        ];
    }
}
