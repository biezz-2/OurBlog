<?php

namespace App\Http\Controllers;

use App\Models\Newsletter;
use App\Models\Subscriber;
use Illuminate\Http\Request;

class NewsletterController extends Controller
{
    /**
     * Get all newsletters (Admin)
     */
    public function index()
    {
        $newsletters = Newsletter::orderBy('created_at', 'desc')->get();
        return $this->success($newsletters);
    }

    /**
     * Create newsletter (Admin)
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'subject' => 'required|string|max:255',
            'content' => 'required|string',
            'preview_text' => 'nullable|string',
            'scheduled_for' => 'nullable|date',
        ]);

        $newsletter = Newsletter::create([
            'subject' => $validated['subject'],
            'content' => $validated['content'],
            'preview_text' => $validated['preview_text'] ?? null,
            'status' => 'DRAFT',
            'scheduled_for' => $validated['scheduled_for'] ?? null,
        ]);

        return $this->created($newsletter);
    }

    /**
     * Send newsletter (Admin)
     */
    public function send($id)
    {
        $newsletter = Newsletter::find($id);

        if (!$newsletter) {
            return $this->notFound('Newsletter');
        }

        if ($newsletter->status === 'SENT') {
            return $this->error('Newsletter already sent', 'ALREADY_SENT', 400);
        }

        // Get active subscribers
        $subscribers = Subscriber::where('status', 'ACTIVE')->get();

        if ($subscribers->isEmpty()) {
            return $this->error('No active subscribers', 'NO_SUBSCRIBERS', 400);
        }

        // TODO: In production, dispatch to queue
        // foreach ($subscribers as $subscriber) {
        //     SendNewsletterEmail::dispatch($newsletter, $subscriber);
        // }

        // Update newsletter status
        $newsletter->update([
            'status' => 'SENT',
            'sent_at' => now(),
            'stats' => [
                'sent' => $subscribers->count(),
                'opened' => 0,
                'clicked' => 0,
            ],
        ]);

        return $this->success([
            'message' => 'Newsletter sent successfully',
            'recipients' => $subscribers->count(),
        ]);
    }
}
