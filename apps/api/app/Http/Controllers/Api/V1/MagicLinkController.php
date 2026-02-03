<?php

namespace App\Http\Controllers\Api\V1;

use App\Models\User;
use App\Models\Role;
use App\Notifications\MagicLinkNotification;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\DB;
use Carbon\Carbon;

class MagicLinkController
{
    /**
     * Send magic link
     */
    public function sendMagicLink(Request $request)
    {
        $request->validate(['email' => 'required|email']);

        $user = User::where('email', $request->email)->first();

        if (!$user) {
            // Optional: Create user on the fly for passwordless signup
            $user = User::create([
                'email' => $request->email,
                'name' => explode('@', $request->email)[0],
                'password' => Hash::make(Str::random(32)), // Random password for security
            ]);
            $user->assignRole('SUBSCRIBER');
        }

        $token = Str::random(64);

        DB::table('magic_link_tokens')->updateOrInsert(
            ['email' => $request->email],
            [
                'token' => Hash::make($token),
                'created_at' => Carbon::now()
            ]
        );

        $user->notify(new MagicLinkNotification($token));

        return response()->json([
            'success' => true,
            'message' => 'Magic link sent successfully',
        ]);
    }

    /**
     * Login via magic link
     */
    public function login(Request $request)
    {
        $request->validate([
            'token' => 'required',
            'email' => 'required|email',
        ]);

        $magic = DB::table('magic_link_tokens')->where('email', $request->email)->first();

        if (!$magic || !Hash::check($request->token, $magic->token)) {
            return response()->json([
                'success' => false,
                'message' => 'Invalid or expired magic link',
            ], 400);
        }

        if (Carbon::parse($magic->created_at)->addMinutes(15)->isPast()) {
            return response()->json([
                'success' => false,
                'message' => 'Magic link has expired (valid for 15 minutes)',
            ], 400);
        }

        $user = User::where('email', $request->email)->first();

        // Revoke tokens if needed
        // $user->tokens()->delete();

        $token = $user->createToken('auth_token')->plainTextToken;

        DB::table('magic_link_tokens')->where('email', $request->email)->delete();

        return response()->json([
            'success' => true,
            'message' => 'Login successful',
            'user' => $user->load('roles'),
            'access_token' => $token,
            'token_type' => 'Bearer',
        ]);
    }
}
