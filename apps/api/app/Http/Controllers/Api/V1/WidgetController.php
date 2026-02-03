<?php

namespace App\Http\Controllers\Api\V1;

use App\Models\Widget;
use Illuminate\Http\Request;
use App\Http\Controllers\Controller;

class WidgetController extends Controller
{
    /**
     * Display a listing of widgets for an organization.
     */
    public function index(Request $request)
    {
        $organizationId = $request->input('organization_id');

        if (!$organizationId) {
            return response()->json(['error' => 'Organization ID required'], 400);
        }

        $widgets = Widget::where('organization_id', $organizationId)
            ->orderBy('area')
            ->orderBy('order')
            ->get();

        return response()->json($widgets);
    }

    /**
     * Store a newly created widget in storage.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'organization_id' => 'required|exists:organizations,id',
            'type' => 'required|string',
            'area' => 'required|string',
            'order' => 'integer',
            'config' => 'nullable|array',
            'visibility' => 'nullable|array',
        ]);

        $widget = Widget::create($validated);
        return response()->json($widget, 201);
    }

    /**
     * Display the specified widget.
     */
    public function show(Widget $widget)
    {
        return response()->json($widget);
    }

    /**
     * Update the specified widget in storage.
     */
    public function update(Request $request, Widget $widget)
    {
        $validated = $request->validate([
            'type' => 'string',
            'area' => 'string',
            'order' => 'integer',
            'config' => 'nullable|array',
            'visibility' => 'nullable|array',
        ]);

        $widget->update($validated);
        return response()->json($widget);
    }

    /**
     * Remove the specified widget from storage.
     */
    public function destroy(Widget $widget)
    {
        $widget->delete();
        return response()->json(null, 204);
    }

    /**
     * Bulk update widget positions (for drag-drop reordering).
     */
    public function reorder(Request $request)
    {
        $validated = $request->validate([
            'widgets' => 'required|array',
            'widgets.*.id' => 'required|exists:widgets,id',
            'widgets.*.order' => 'required|integer',
            'widgets.*.area' => 'required|string',
        ]);

        foreach ($validated['widgets'] as $widgetData) {
            Widget::where('id', $widgetData['id'])->update([
                'order' => $widgetData['order'],
                'area' => $widgetData['area'],
            ]);
        }

        return response()->json(['message' => 'Widgets reordered successfully']);
    }
}
