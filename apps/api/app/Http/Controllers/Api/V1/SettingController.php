<?php

namespace App\Http\Controllers\Api\V1;

use App\Models\SiteSetting;
use Illuminate\Http\Request;
use App\Http\Controllers\Controller;

class SettingController extends Controller
{
    /**
     * Display all settings for an organization.
     */
    public function index(Request $request)
    {
        $organizationId = $request->input('organization_id');

        if (!$organizationId) {
            return response()->json(['error' => 'Organization ID required'], 400);
        }

        $settings = SiteSetting::where('organization_id', $organizationId)->get();

        // Transform to key-value pairs for easier frontend consumption
        $settingsArray = $settings->mapWithKeys(function ($setting) {
            $value = $setting->value;

            // Parse value based on type
            switch ($setting->type) {
                case 'number':
                    $value = (float) $value;
                    break;
                case 'boolean':
                    $value = filter_var($value, FILTER_VALIDATE_BOOLEAN);
                    break;
                case 'json':
                    $value = json_decode($value, true);
                    break;
            }

            return [$setting->key => $value];
        });

        return response()->json($settingsArray);
    }

    /**
     * Get a specific setting by key.
     */
    public function show(Request $request, $key)
    {
        $organizationId = $request->input('organization_id');

        if (!$organizationId) {
            return response()->json(['error' => 'Organization ID required'], 400);
        }

        $setting = SiteSetting::where('organization_id', $organizationId)
            ->where('key', $key)
            ->first();

        if (!$setting) {
            return response()->json(['error' => 'Setting not found'], 404);
        }

        return response()->json($setting);
    }

    /**
     * Update or create settings (batch).
     */
    public function updateBatch(Request $request)
    {
        $organizationId = $request->input('organization_id');

        if (!$organizationId) {
            return response()->json(['error' => 'Organization ID required'], 400);
        }

        $settings = $request->input('settings', []);

        foreach ($settings as $key => $value) {
            // Determine type
            $type = 'string';
            if (is_bool($value)) {
                $type = 'boolean';
                $value = $value ? '1' : '0';
            } elseif (is_numeric($value)) {
                $type = 'number';
            } elseif (is_array($value)) {
                $type = 'json';
                $value = json_encode($value);
            }

            SiteSetting::updateOrCreate(
                [
                    'organization_id' => $organizationId,
                    'key' => $key,
                ],
                [
                    'value' => $value,
                    'type' => $type,
                ]
            );
        }

        return response()->json(['message' => 'Settings updated successfully']);
    }

    /**
     * Delete a specific setting.
     */
    public function destroy(Request $request, $key)
    {
        $organizationId = $request->input('organization_id');

        if (!$organizationId) {
            return response()->json(['error' => 'Organization ID required'], 400);
        }

        SiteSetting::where('organization_id', $organizationId)
            ->where('key', $key)
            ->delete();

        return response()->json(['message' => 'Setting deleted successfully']);
    }
}
