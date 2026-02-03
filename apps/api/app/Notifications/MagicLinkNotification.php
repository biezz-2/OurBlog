<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class MagicLinkNotification extends Notification
{
    use Queueable;

    public $token;

    public function __construct($token)
    {
        $this->token = $token;
    }

    public function via($notifiable)
    {
        return ['mail'];
    }

    public function toMail($notifiable)
    {
        $url = config('app.frontend_url', 'http://localhost:3000') . '/auth/magic-link/callback?token=' . $this->token . '&email=' . urlencode($notifiable->email);

        return (new MailMessage)
            ->subject('Your Magic Link Login')
            ->line('Click the button below to log in to your account without a password.')
            ->action('Log In', $url)
            ->line('This link will expire in 15 minutes.')
            ->line('If you did not request this magic link, you can safely ignore this email.');
    }
}
