<?php

declare(strict_types=1);

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

/**
 * Serves internal setup guides. Files live in resources/docs (never public/),
 * so they are only reachable through these role-protected routes.
 */
class GuideController extends Controller
{
    private const NO_CACHE = 'private, no-store, max-age=0';

    public function amazonSync(): BinaryFileResponse
    {
        return $this->html('Amazon-Sync-Setup-Guide');
    }

    public function amazonSyncPdf(): BinaryFileResponse
    {
        return $this->pdf('Amazon-Sync-Setup-Guide');
    }

    public function amazonKeys(): BinaryFileResponse
    {
        return $this->html('Amazon-Keys-Checklist');
    }

    public function amazonKeysPdf(): BinaryFileResponse
    {
        return $this->pdf('Amazon-Keys-Checklist');
    }

    private function html(string $name): BinaryFileResponse
    {
        return response()->file(resource_path("docs/{$name}.html"), [
            'Content-Type' => 'text/html; charset=UTF-8',
            'Cache-Control' => self::NO_CACHE,
        ]);
    }

    private function pdf(string $name): BinaryFileResponse
    {
        return response()->download(resource_path("docs/{$name}.pdf"), "{$name}.pdf", [
            'Content-Type' => 'application/pdf',
            'Cache-Control' => self::NO_CACHE,
        ]);
    }
}
