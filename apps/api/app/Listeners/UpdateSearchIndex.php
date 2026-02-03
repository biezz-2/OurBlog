<?php

namespace App\Listeners;

use App\Events\PostPublished;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Support\Facades\Log;

class UpdateSearchIndex implements ShouldQueue
{
    use InteractsWithQueue;

    /**
     * Create the event listener.
     */
    public function __construct()
    {
        //
    }

    /**
     * Handle the event.
     */
    public function handle(PostPublished $event): void
    {
        Log::info("Updating search index for post: {$event->post->title} (ID: {$event->post->id})");

        // TODO: Integrate with Search Service or Meilisearch/Algolia
        // In this architecture, it could be sending another HTTP request
        // or just logging it for now as proof of concept.
    }
}
