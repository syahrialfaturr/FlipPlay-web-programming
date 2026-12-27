<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\MediaResource;
use App\Models\Media;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class WatchlistController extends Controller
{
    // Menampilkan daftar watchlist pribadi milik user yang sedang login
    public function index(Request $request)
    {
        $items = $request->user()
            ->watchlist()
            ->latest('media_user.created_at')
            ->get();

        return MediaResource::collection($items);
    }

    // Menambahkan media ke watchlist user (tolak duplikat dengan 409 Conflict)
    public function store(Request $request, Media $media): JsonResponse
    {
        $user = $request->user();

        if ($user->watchlist()->where('media_id', $media->id)->exists()) {
            return response()->json([
                'message' => 'Media sudah ada dalam watchlist kamu.',
            ], 409);
        }

        $user->watchlist()->attach($media->id);

        return response()->json([
            'message' => 'Media berhasil ditambahkan ke watchlist.',
            'data' => new MediaResource($media),
        ], 201);
    }

    // Menghapus media dari watchlist user
    public function destroy(Request $request, Media $media): JsonResponse
    {
        $deleted = $request->user()->watchlist()->detach($media->id);

        if ($deleted === 0) {
            return response()->json([
                'message' => 'Media tidak ditemukan dalam watchlist kamu.',
            ], 404);
        }

        return response()->json([
            'message' => 'Media berhasil dihapus dari watchlist.',
        ]);
    }
}
