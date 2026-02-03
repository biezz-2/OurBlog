<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Redirect;
use Illuminate\Http\Request;

class RedirectController extends Controller
{
    /**
     * Get all redirects
     */
    public function index()
    {
        $redirects = Redirect::orderBy('created_at', 'desc')->get();
        return $this->success($redirects);
    }

    /**
     * Create a new redirect
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'from_path' => 'required|string',
            'to_path' => 'required|string',
            'type' => 'nullable|integer|in:301,302',
            'active' => 'nullable|boolean',
        ]);

        $redirect = Redirect::create($validated);

        return $this->created($redirect);
    }

    /**
     * Update a redirect
     */
    public function update(Request $request, $id)
    {
        $redirect = Redirect::findOrFail($id);

        $validated = $request->validate([
            'from_path' => 'sometimes|string',
            'to_path' => 'sometimes|string',
            'type' => 'sometimes|integer|in:301,302',
            'active' => 'sometimes|boolean',
        ]);

        $redirect->update($validated);

        return $this->success($redirect);
    }

    /**
     * Delete a redirect
     */
    public function destroy($id)
    {
        $redirect = Redirect::findOrFail($id);
        $redirect->delete();

        return $this->success(['success' => true]);
    }

    /**
     * Check if path needs redirect and return target
     */
    public function check(Request $request)
    {
        $path = $request->query('path');

        $redirect = Redirect::active()
            ->where('from_path', $path)
            ->first();

        if (!$redirect) {
            return $this->success(['redirect' => false]);
        }

        // Increment hit counter
        $redirect->incrementHits();

        return $this->success([
            'redirect' => true,
            'to_path' => $redirect->to_path,
            'type' => $redirect->type,
        ]);
    }
}
