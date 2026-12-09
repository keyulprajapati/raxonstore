<?php

declare(strict_types=1);

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

/**
 * Serves internal setup guides and Admin User Manuals. Files live in
 * resources/docs (never public/), so they are only reachable through these
 * authenticated, role-protected routes.
 */
class GuideController extends Controller
{
    private const NO_CACHE = 'private, no-store, max-age=0';

    /** @var array<string, string> */
    private const MODULE_MANUALS = [
        'dashboard' => '01-Dashboard-Manual',
        'products' => '02-Products-Manual',
        'categories' => '03-Categories-Manual',
        'seo-manager' => '04-SEO-Manager-Manual',
        'sitemaps' => '05-Sitemaps-Manual',
        'analytics' => '06-Analytics-Manual',
        'marketplace-sync' => '07-Marketplace-Sync-Manual',
        'media-storage' => '08-Media-Storage-Manual',
        'settings' => '09-Settings-Manual',
    ];

    public function manuals(): Response
    {
        return Inertia::render('Admin/UserManuals');
    }

    public function userManual(): BinaryFileResponse
    {
        return $this->html('Radiant-Admin-User-Manual');
    }

    public function userManualPdf(): BinaryFileResponse
    {
        return $this->pdf('Radiant-Admin-User-Manual');
    }

    public function productSyncLogic(): BinaryFileResponse
    {
        return $this->html('Product-Sync-Logic-Guide');
    }

    public function productSyncLogicPdf(): BinaryFileResponse
    {
        return $this->pdf('Product-Sync-Logic-Guide');
    }

    public function moduleGuide(string $module): BinaryFileResponse
    {
        $filename = $this->resolveModuleFilename($module);

        return $this->html("modules/{$filename}", "{$filename}.html");
    }

    public function moduleGuidePdf(string $module): BinaryFileResponse
    {
        $filename = $this->resolveModuleFilename($module);

        return $this->pdf("modules/{$filename}", "{$filename}.pdf");
    }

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

    private function resolveModuleFilename(string $module): string
    {
        $normalized = strtolower(trim($module));
        abort_unless(isset(self::MODULE_MANUALS[$normalized]), 404);

        return self::MODULE_MANUALS[$normalized];
    }

    private function html(string $relativePath, ?string $downloadName = null): BinaryFileResponse
    {
        unset($downloadName);

        return response()->file(resource_path("docs/{$relativePath}.html"), [
            'Content-Type' => 'text/html; charset=UTF-8',
            'Cache-Control' => self::NO_CACHE,
        ]);
    }

    private function pdf(string $relativePath, ?string $downloadName = null): BinaryFileResponse
    {
        $filename = $downloadName ?? basename($relativePath).'.pdf';

        return response()->download(resource_path("docs/{$relativePath}.pdf"), $filename, [
            'Content-Type' => 'application/pdf',
            'Cache-Control' => self::NO_CACHE,
        ]);
    }
}
