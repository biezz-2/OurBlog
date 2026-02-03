<?php

namespace App\Http\Controllers;

use App\Models\Ad;
use App\Models\AdZone;
use Illuminate\Http\Request;
use Carbon\Carbon;

class AdController extends Controller
{
    /**
     * Get all ads (Admin)
     */
    public function index()
    {
        $ads = Ad::with('zone')->orderBy('created_at', 'desc')->get();
        return $this->success($ads);
    }

    /**
     * Create new ad (Admin)
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'ad_zone_id' => 'required|exists:ad_zones,id',
            'name' => 'required|string|max:255',
            'type' => 'required|in:IMAGE,CODE,ADSENSE',
            'content' => 'nullable|string',
            'image_url' => 'nullable|string',
            'destination_url' => 'nullable|string',
            'start_date' => 'nullable|date',
            'end_date' => 'nullable|date',
            'is_active' => 'boolean',
            'weight' => 'integer|min:1',
        ]);

        $ad = Ad::create($validated);
        return $this->created($ad);
    }

    /**
     * Get ad stats (Admin)
     */
    public function stats()
    {
        $stats = [
            'total_ads' => Ad::count(),
            'active_ads' => Ad::where('is_active', true)->count(),
            'total_impressions' => Ad::sum('impressions'),
            'total_clicks' => Ad::sum('clicks'),
            'ctr' => Ad::sum('clicks') > 0
                ? round((Ad::sum('clicks') / Ad::sum('impressions')) * 100, 2)
                : 0,
            'top_performing' => Ad::orderBy('clicks', 'desc')->limit(5)->get(['id', 'name', 'clicks', 'impressions']),
        ];

        return $this->success($stats);
    }

    /**
     * Get ad for specific zone (Public)
     */
    public function getForZone($zone)
    {
        // Find zone by slug
        $adZone = AdZone::where('slug', $zone)->first();

        if (!$adZone) {
            return $this->notFound('Zone');
        }

        // Get active ads for this zone
        $now = Carbon::now();
        $ads = Ad::where('ad_zone_id', $adZone->id)
            ->where('is_active', true)
            ->where(function ($query) use ($now) {
                $query->whereNull('start_date')
                    ->orWhere('start_date', '<=', $now);
            })
            ->where(function ($query) use ($now) {
                $query->whereNull('end_date')
                    ->orWhere('end_date', '>=', $now);
            })
            ->get();

        if ($ads->isEmpty()) {
            return $this->success(null);
        }

        // Weighted random selection for rotation
        $totalWeight = $ads->sum('weight');
        $random = rand(1, $totalWeight);
        $currentWeight = 0;

        foreach ($ads as $ad) {
            $currentWeight += $ad->weight;
            if ($random <= $currentWeight) {
                // Increment impression count
                $ad->increment('impressions');
                return $this->success($ad);
            }
        }

        return $this->success($ads->first());
    }

    /**
     * Track ad click and redirect (Public)
     */
    public function recordClick($id)
    {
        $ad = Ad::find($id);

        if (!$ad) {
            return $this->notFound('Ad');
        }

        // Increment click count
        $ad->increment('clicks');

        // Redirect if destination URL exists
        if ($ad->destination_url) {
            return redirect($ad->destination_url);
        }

        return $this->success(['success' => true]);
    }
}
