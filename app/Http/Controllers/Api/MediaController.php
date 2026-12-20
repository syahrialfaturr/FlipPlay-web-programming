<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreMediaRequest;
use App\Http\Requests\UpdateMediaRequest;
use App\Http\Resources\MediaResource;
use App\Models\Media;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class MediaController extends Controller
{
    // Menampilkan semua media dan pencarian berdasarkan judul
    public function index(Request $request)
    {
        $media = Media::query()
            ->when($request->filled('search'), function ($query) use ($request) {
                $query->where('title', 'like', '%' . $request->search . '%');
            })
            ->latest()
            ->get();

        return MediaResource::collection($media);
    }

    // Menampilkan detail media beserta member dalam koleksinya
    public function show(Media $media)
    {
        return new MediaResource($media->load('members'));
    }

    // Menambahkan media baru beserta poster
    public function store(StoreMediaRequest $request)
    {
        $data = $request->validated();

        if ($request->hasFile('poster')) {
            $data['poster'] = $request->file('poster')
                ->store('posters', 'public');
        }

        $media = Media::create($data);

        return (new MediaResource($media))
            ->response()
            ->setStatusCode(201);
    }

    // Memperbarui data media beserta poster
    public function update(UpdateMediaRequest $request, Media $media)
    {
        $data = $request->validated();

        if ($request->hasFile('poster')) {
            if ($media->poster) {
                Storage::disk('public')->delete($media->poster);
            }

            $data['poster'] = $request->file('poster')
                ->store('posters', 'public');
        }

        $media->update($data);

        return new MediaResource($media->fresh());
    }

    // Menghapus media beserta poster
    public function destroy(Media $media)
    {
        if ($media->poster) {
            Storage::disk('public')->delete($media->poster);
        }

        $media->delete();

        return response()->json([
            'message' => 'Media berhasil dihapus.',
        ], 200);
    }
}