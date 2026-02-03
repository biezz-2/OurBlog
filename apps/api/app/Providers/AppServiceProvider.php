<?php

namespace App\Providers;

use Illuminate\Support\ServiceProvider;

use Illuminate\Support\Facades\Event;
use SocialiteProviders\Manager\SocialiteWasCalled;
use SocialiteProviders\Clerk\ClerkExtendSocialite;
use App\Events\PostPublished;
use App\Events\CommentPosted;
use App\Events\UserRegistered;
use App\Listeners\UpdateSearchIndex;
use App\Listeners\NotifyAuthor;
use App\Listeners\SendWelcomeEmail;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        Event::listen(
            SocialiteWasCalled::class,
            ClerkExtendSocialite::class . '@handle',
        );

        Event::listen(
            PostPublished::class,
            UpdateSearchIndex::class,
        );

        Event::listen(
            CommentPosted::class,
            NotifyAuthor::class,
        );

        Event::listen(
            UserRegistered::class,
            SendWelcomeEmail::class,
        );
    }
}
