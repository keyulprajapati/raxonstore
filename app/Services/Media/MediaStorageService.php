<?php

declare(strict_types=1);

namespace App\Services\Media;

use App\DTOs\Media\SavedMediaFileData;
use App\Exceptions\MediaUploadException;
use App\Models\MediaAsset;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Str;
use SplFileInfo;

final class MediaStorageService
{
    public const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;

    private const ALLOWED_MIME_EXTENSIONS = [
        'image/jpeg' => 'jpg',
        'image/jpg' => 'jpg',
        'image/png' => 'png',
        'image/webp' => 'webp',
        'image/avif' => 'avif',
        'image/gif' => 'gif',
        'image/svg+xml' => 'svg',
    ];

    private const IMAGE_EXTS = ['jpg', 'jpeg', 'png', 'webp', 'avif', 'gif', 'svg'];

    public function storageRoot(): string
    {
        return storage_path('app/uploads');
    }

    public function sanitizeFolder(?string $folder): string
    {
        $clean = preg_replace('/[^a-z0-9_-]/', '', strtolower((string) ($folder ?: 'products')));

        return $clean !== '' && $clean !== null ? $clean : 'products';
    }

    /**
     * @param  list<string>  $segments
     */
    public function resolveSafeUploadPath(array $segments): ?string
    {
        if ($segments === []) {
            return null;
        }

        $root = realpath($this->storageRoot());
        if ($root === false) {
            return null;
        }

        $cleaned = array_map(static fn (string $segment): string => basename($segment), $segments);
        $candidate = $root.DIRECTORY_SEPARATOR.implode(DIRECTORY_SEPARATOR, $cleaned);
        $real = realpath($candidate);

        if ($real === false || ! str_starts_with($real, $root.DIRECTORY_SEPARATOR)) {
            return null;
        }

        return $real;
    }

    /**
     * @return array{path: string, mimeType: string}
     */
    public function resolvePublicFile(string $relativePath): array
    {
        $segments = array_values(array_filter(explode('/', $relativePath), static fn (string $s): bool => $s !== ''));
        $safePath = $this->resolveSafeUploadPath($segments);

        if ($safePath === null) {
            throw new MediaUploadException('Invalid path', 400);
        }

        if (! is_file($safePath)) {
            throw new MediaUploadException('File not found', 404);
        }

        return [
            'path' => $safePath,
            'mimeType' => $this->getMimeTypeFromFilename($safePath),
        ];
    }

    public function saveUpload(UploadedFile $file, string $folderInput = 'products'): SavedMediaFileData
    {
        if (! $file->isValid() || $file->getSize() === 0) {
            throw new MediaUploadException('Please select a non-empty image file.', 400);
        }

        if ($file->getSize() > self::MAX_UPLOAD_BYTES) {
            throw new MediaUploadException('File size exceeds the 5 MB upload limit.', 400);
        }

        $mimeType = (string) $file->getMimeType();
        $ext = self::ALLOWED_MIME_EXTENSIONS[$mimeType] ?? null;
        if ($ext === null) {
            throw new MediaUploadException('Unsupported file type. Allowed formats: PNG, JPG, WebP, AVIF, GIF, SVG.', 400);
        }

        $folder = $this->sanitizeFolder($folderInput);
        $dir = $this->storageRoot().DIRECTORY_SEPARATOR.$folder;
        File::ensureDirectoryExists($dir);

        $originalName = $file->getClientOriginalName();
        $rawBase = pathinfo($originalName, PATHINFO_FILENAME);
        $baseName = trim((string) preg_replace('/[^a-z0-9-]+/', '-', strtolower($rawBase)), '-');
        $baseName = substr($baseName !== '' ? $baseName : 'asset', 0, 40);

        $suffix = bin2hex(random_bytes(5));
        $filename = "{$baseName}-{$suffix}.{$ext}";

        $sizeBytes = (int) $file->getSize();
        $file->move($dir, $filename);

        return new SavedMediaFileData(
            filename: $filename,
            originalName: $originalName,
            mimeType: $mimeType,
            sizeBytes: $sizeBytes,
            url: "/api/uploads/{$folder}/{$filename}",
            folder: $folder,
        );
    }

    public function deleteUpload(string $urlPath): void
    {
        if (! str_starts_with($urlPath, '/api/uploads/')) {
            return;
        }

        $relative = array_values(array_filter(explode('/', Str::after($urlPath, '/api/uploads/'))));
        $safePath = $this->resolveSafeUploadPath($relative);

        if ($safePath !== null && is_file($safePath)) {
            @unlink($safePath);
        }
    }

    public function getMimeTypeFromFilename(string $filename): string
    {
        return match (strtolower(pathinfo($filename, PATHINFO_EXTENSION))) {
            'jpg', 'jpeg' => 'image/jpeg',
            'png' => 'image/png',
            'webp' => 'image/webp',
            'avif' => 'image/avif',
            'gif' => 'image/gif',
            'svg' => 'image/svg+xml',
            default => 'application/octet-stream',
        };
    }

    /**
     * @return list<array{id: string, url: string, originalName: string, folder: string, sizeBytes: int, isDeletable: bool}>
     */
    public function listAvailableLocalMedia(): array
    {
        $dbAssets = MediaAsset::query()->orderByDesc('created_at')->get();
        $diskUploads = $this->walkImages($this->storageRoot(), '/api/uploads', 'uploads');
        $publicImages = $this->walkImages(public_path('images'), '/images', 'starter');

        $seen = [];
        $combined = [];

        foreach ($dbAssets as $asset) {
            if (! isset($seen[$asset->url])) {
                $seen[$asset->url] = true;
                $combined[] = [
                    'id' => (string) $asset->id,
                    'url' => $asset->url,
                    'originalName' => $asset->original_name,
                    'folder' => $asset->folder,
                    'sizeBytes' => (int) $asset->size_bytes,
                    'isDeletable' => true,
                ];
            }
        }

        foreach ([...$diskUploads, ...$publicImages] as $item) {
            if (! isset($seen[$item['url']])) {
                $seen[$item['url']] = true;
                $combined[] = $item;
            }
        }

        return $combined;
    }

    public function countAvailableLocalMedia(): int
    {
        return count($this->listAvailableLocalMedia());
    }

    /**
     * @return list<array{id: string, url: string, originalName: string, folder: string, sizeBytes: int, isDeletable: bool}>
     */
    private function walkImages(string $baseDir, string $urlPrefix, string $folderLabel): array
    {
        if (! is_dir($baseDir)) {
            return [];
        }

        $results = [];
        $normalizedBase = str_replace('\\', '/', realpath($baseDir) ?: $baseDir);

        /** @var SplFileInfo $file */
        foreach (File::allFiles($baseDir) as $file) {
            $ext = strtolower($file->getExtension());
            if (! in_array($ext, self::IMAGE_EXTS, true)) {
                continue;
            }

            $normalizedFull = str_replace('\\', '/', $file->getPathname());
            $rel = ltrim(Str::after($normalizedFull, $normalizedBase), '/');
            $url = "{$urlPrefix}/{$rel}";

            $results[] = [
                'id' => "disk:{$url}",
                'url' => $url,
                'originalName' => $file->getFilename(),
                'folder' => $folderLabel,
                'sizeBytes' => (int) $file->getSize(),
                'isDeletable' => false,
            ];
        }

        return $results;
    }
}
