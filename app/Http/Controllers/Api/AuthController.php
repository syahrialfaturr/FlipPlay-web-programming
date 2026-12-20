<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use PHPOpenSourceSaver\JWTAuth\JWTGuard;

class AuthController extends Controller
{
    private function guard(): JWTGuard
    {
        /** @var JWTGuard $guard */
        $guard = auth('api');

        return $guard;
    }

    // Mendaftarkan pengguna baru
    public function register(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|email|unique:users,email',
            'password' => 'required|string|min:8',
        ]);

        $user = User::create($validated);
        $user->refresh(); // agar default DB role='user' ikut terbaca di JSON response

        $token = $this->guard()->login($user);

        return response()->json([
            'message' => 'User registered successfully',
            'user' => $user,
            'access_token' => $token,
            'token_type' => 'bearer',
        ], 201);
    }

    // Login pengguna
    public function login(Request $request)
    {
        $credentials = $request->validate([
            'email' => 'required|email',
            'password' => 'required|string',
        ]);

        if (!$token = $this->guard()->attempt($credentials)) {
            return response()->json([
                'message' => 'Invalid email or password',
            ], 401);
        }

        return response()->json([
            'message' => 'Login successful',
            'user' => $this->guard()->user(),
            'access_token' => $token,
            'token_type' => 'bearer',
        ]);
    }

    // Menampilkan profil pengguna yang sedang login
    public function me()
    {
        return response()->json([
            'user' => $this->guard()->user(),
        ]);
    }

    // Logout dan menonaktifkan token JWT
    public function logout()
    {
        $this->guard()->logout();

        return response()->json([
            'message' => 'Logout successful',
        ]);
    }
}
