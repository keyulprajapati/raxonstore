<?php

declare(strict_types=1);

namespace App\Http\Requests\Admin;

use App\DTOs\Seo\CustomSitemapEntryData;
use App\Enums\SitemapChangeFreq;
use App\Models\CustomSitemapEntry;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

final class CustomSitemapEntryRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can('create', CustomSitemapEntry::class) ?? false;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'path' => ['required', 'string', 'min:1', 'max:240', 'starts_with:/'],
            'label' => ['nullable', 'string', 'max:120'],
            'priority' => ['numeric', 'min:0', 'max:1'],
            'change_freq' => ['required', Rule::in(SitemapChangeFreq::values())],
            'is_active' => ['boolean'],
        ];
    }

    public function toDto(): CustomSitemapEntryData
    {
        /** @var array<string, mixed> $validated */
        $validated = $this->validated();

        return new CustomSitemapEntryData(
            path: (string) $validated['path'],
            label: (string) ($validated['label'] ?? ''),
            priority: (float) ($validated['priority'] ?? 0.5),
            changeFreq: SitemapChangeFreq::from((string) $validated['change_freq']),
            isActive: (bool) ($validated['is_active'] ?? true),
        );
    }
}
