<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Actions\Media\UploadMediaAssetAction;
use App\Exceptions\MediaUploadException;
use App\Http\Requests\Admin\UploadMediaRequest;
use App\Http\Resources\MediaAssetResource;
use App\Services\Media\MediaStorageService;
use Illuminate\Http\JsonResponse;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

final class MediaUploadController extends Controller
{
    public function store(UploadMediaRequest $request, UploadMediaAssetAction $action): JsonResponse
    {
        try {
            $asset = $action->execute($request->toDto());

            return response()->json([
                'ok' => true,
                'data' => (new MediaAssetResource($asset))->resolve($request),
            ], 201);
        } catch (MediaUploadException $exception) {
            return response()->json([
                'ok' => false,
                'error' => $exception->getMessage(),
            ], $exception->statusCode());
        }
    }

    public function show(string $path, MediaStorageService $mediaStorage): BinaryFileResponse
    {
        $resolved = $mediaStorage->resolvePublicFile($path);

        return response()->file($resolved['path'], [
            'Content-Type' => $resolved['mimeType'],
            'Cache-Control' => 'public, max-age=31536000, immutable',
        ]);
    }
}
