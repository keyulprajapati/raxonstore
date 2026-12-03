<?php

declare(strict_types=1);

namespace App\Http\Requests\Admin;

use App\DTOs\Media\UploadMediaData;
use App\Models\MediaAsset;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Http\UploadedFile;

final class UploadMediaRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can('create', MediaAsset::class) ?? false;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'file' => ['required', 'file', 'max:5120', 'mimetypes:image/jpeg,image/png,image/webp,image/avif,image/gif,image/svg+xml'],
            'folder' => ['nullable', 'string', 'max:64'],
            'alt' => ['nullable', 'string', 'max:160'],
        ];
    }

    public function toDto(): UploadMediaData
    {
        /** @var UploadedFile $file */
        $file = $this->file('file');
        $validated = $this->validated();

        return new UploadMediaData(
            file: $file,
            folder: (string) ($validated['folder'] ?? 'products'),
            alt: (string) ($validated['alt'] ?? ''),
            userId: $this->user()?->id,
        );
    }
}
