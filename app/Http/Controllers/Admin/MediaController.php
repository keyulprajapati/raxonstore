<?php

declare(strict_types=1);

namespace App\Http\Controllers\Admin;

use App\Actions\Media\DeleteMediaAssetAction;
use App\Http\Controllers\Controller;
use App\Models\MediaAsset;
use App\Services\Media\MediaStorageService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

final class MediaController extends Controller
{
    public function index(MediaStorageService $mediaStorage): Response
    {
        Gate::authorize('viewAny', MediaAsset::class);

        return Inertia::render('Admin/Media', [
            'assets' => $mediaStorage->listAvailableLocalMedia(),
        ]);
    }

    public function destroy(
        Request $request,
        MediaAsset $asset,
        DeleteMediaAssetAction $action,
    ): RedirectResponse {
        Gate::authorize('delete', $asset);

        $action->execute($asset, $request->user()?->id);

        return back()->with('success', 'Asset removed from project storage');
    }
}
