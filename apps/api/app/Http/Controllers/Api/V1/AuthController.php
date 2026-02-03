<?php

namespace App\Http\Controllers\Api\V1;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

class AuthController
{
    /**
     * Register a new user
     */
    public function register(Request $request)
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|string|email|max:255|unique:users',
            'password' => 'required|string|min:8|confirmed',
            'username' => 'nullable|string|max:255|unique:users',
        ]);

        $user = User::create([
            'name' => $request->name,
            'email' => $request->email,
            'password' => Hash::make($request->password),
            'username' => $request->username ?? strtolower(str_replace(' ', '', $request->name)),
        ]);

        // Assign default role (SUBSCRIBER)
        $user->assignRole('SUBSCRIBER');

        // Create token
        $token = $user->createToken('auth_token')->plainTextToken;

        return response()->json([
            'success' => true,
            'message' => 'User registered successfully',
            'user' => $user,
            'access_token' => $token,
            'token_type' => 'Bearer',
        ], 201);
    }

    /**
     * Login user
     */
    public function login(Request $request)
    {
        $request->validate([
            'email' => 'required|email',
            'password' => 'required',
            'code' => 'nullable|string|size:6',
        ]);

        $user = User::where('email', $request->email)->first();

        if (!$user || !Hash::check($request->password, $user->password)) {
            throw ValidationException::withMessages([
                'email' => ['The provided credentials are incorrect.'],
            ]);
        }

        // 2FA Verification
        if ($user->two_factor_confirmed_at) {
            if (!$request->code) {
                return response()->json([
                    'success' => false,
                    'requires_2fa' => true,
                    'message' => '2FA verification required',
                ]);
            }

            $google2fa = new \PragmaRX\Google2FA\Google2FA();
            $secret = \Illuminate\Support\Facades\Crypt::decryptString($user->two_factor_secret);

            if (!$google2fa->verifyKey($secret, $request->code)) {
                // Check recovery codes
                $recoveryCodes = $user->two_factor_recovery_codes ? json_decode(\Illuminate\Support\Facades\Crypt::decryptString($user->two_factor_recovery_codes), true) : [];

                if (in_array($request->code, $recoveryCodes)) {
                    // Remove used recovery code
                    $recoveryCodes = array_values(array_diff($recoveryCodes, [$request->code]));
                    $user->two_factor_recovery_codes = \Illuminate\Support\Facades\Crypt::encryptString(json_encode($recoveryCodes));
                    $user->save();
                } else {
                    throw ValidationException::withMessages([
                        'code' => ['Invalid 2FA code'],
                    ]);
                }
            }
        }

        // Check if email is verified (optional - uncomment if needed)
        // if (!$user->email_verified_at) {
        //     throw ValidationException::withMessages([
        //         'email' => ['Please verify your email before logging in.'],
        //     ]);
        // }

        // Revoke all previous tokens (optional - for single session)
        // $user->tokens()->delete();

        // Create new token
        $token = $user->createToken('auth_token')->plainTextToken;

        return response()->json([
            'success' => true,
            'message' => 'Login successful',
            'user' => $user->load('roles'),
            'access_token' => $token,
            'token_type' => 'Bearer',
        ]);
    }

    /**
     * Logout user (revoke token)
     */
    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()->delete();

        return response()->json([
            'success' => true,
            'message' => 'Logged out successfully',
        ]);
    }

    /**
     * Refresh token (create new token and revoke old one)
     */
    public function refresh(Request $request)
    {
        $user = $request->user();

        // Revoke current token
        $request->user()->currentAccessToken()->delete();

        // Create new token
        $token = $user->createToken('auth_token')->plainTextToken;

        return response()->json([
            'success' => true,
            'message' => 'Token refreshed successfully',
            'access_token' => $token,
            'token_type' => 'Bearer',
        ]);
    }

    /**
     * Get authenticated user
     */
    public function me(Request $request)
    {
        return response()->json([
            'success' => true,
            'user' => $request->user()->load(['roles.permissions']),
        ]);
    }
}
