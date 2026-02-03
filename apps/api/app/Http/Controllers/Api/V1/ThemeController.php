<?php

namespace App\Http\Controllers\Api\V1;

use App\Models\Theme;
use Illuminate\Http\Request;
use App\Http\Controllers\Controller;

class ThemeController extends Controller
{
    /**
     * Display a listing of available themes.
     */
    public function index()
    {
        $themes = Theme::all();
        return response()->json($themes);
    }

    /**
     * Store a newly created theme in storage.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'slug' => 'required|string|unique:themes,slug',
            'version' => 'string',
            'config' => 'nullable|array',
            'custom_css' => 'nullable|string',
        ]);

        $theme = Theme::create($validated);
        return response()->json($theme, 201);
    }

    /**
     * Display the specified theme.
     */
    public function show(Theme $theme)
    {
        return response()->json($theme);
    }

    /**
     * Update the specified theme in storage.
     */
    public function update(Request $request, Theme $theme)
    {
        $validated = $request->validate([
            'name' => 'string|max:255',
            'version' => 'string',
            'config' => 'nullable|array',
            'custom_css' => 'nullable|string',
        ]);

        $theme->update($validated);
        return response()->json($theme);
    }

    /**
     * Remove the specified theme from storage.
     */
    public function destroy(Theme $theme)
    {
        $theme->delete();
        return response()->json(null, 204);
    }

    /**
     * Activate a theme for the current organization.
     */
    public function activate(Request $request, $slug)
    {
        $theme = Theme::where('slug', $slug)->firstOrFail();

        // Get organization ID from request (should be set by middleware/auth)
        $organizationId = $request->input('organization_id');

        if (!$organizationId) {
            return response()->json(['error' => 'Organization ID required'], 400);
        }

        // Update or create site config with the active theme
        $siteConfig = \App\Models\SiteConfig::updateOrCreate(
            ['organization_id' => $organizationId],
            ['active_theme_id' => $theme->id]
        );

        return response()->json([
            'message' => 'Theme activated successfully',
            'theme' => $theme,
            'site_config' => $siteConfig
        ]);
    }
}
