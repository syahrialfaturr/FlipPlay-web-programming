<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\MediaController;
use App\Http\Controllers\Api\MemberController;
use App\Http\Controllers\Api\MemberCollectionController;
use App\Http\Controllers\Api\WatchlistController;

// ==========================================
// 1. AUTHENTICATION - JWT
// ==========================================

Route::prefix('auth')->group(function () {

    // Public authentication routes
    Route::post('/register', [AuthController::class, 'register']);
    Route::post('/login', [AuthController::class, 'login']);

    // Protected authentication routes
    Route::middleware('auth:api')->group(function () {
        Route::get('/me', [AuthController::class, 'me']);
        Route::post('/logout', [AuthController::class, 'logout']);
    });

});

// ==========================================
// 2. PUBLIC MEDIA ROUTES
// ==========================================

Route::apiResource('media', MediaController::class)
    ->only(['index', 'show'])
    ->parameters(['media' => 'media']);

// ==========================================
// 3. PROTECTED MEMBER ROUTES
// ==========================================

Route::middleware('auth:api')->group(function () {

    Route::apiResource('members', MemberController::class);

    Route::get(
        '/members/{member}/collection',
        [MemberCollectionController::class, 'index']
    );

    Route::post(
        '/members/{member}/collection/{media}',
        [MemberCollectionController::class, 'store']
    );

    Route::delete(
        '/members/{member}/collection/{media}',
        [MemberCollectionController::class, 'destroy']
    );

    // Watchlist pribadi user yang sedang login
    Route::get('/watchlist', [WatchlistController::class, 'index']);
    Route::post('/watchlist/{media}', [WatchlistController::class, 'store']);
    Route::delete('/watchlist/{media}', [WatchlistController::class, 'destroy']);

});

// ==========================================
// 4. CREATOR STUDIO
// ==========================================

Route::middleware(['auth:api', 'role:creator'])
    ->prefix('creator')
    ->group(function () {

        Route::apiResource('media', MediaController::class)
            ->parameters(['media' => 'media']);

    });
