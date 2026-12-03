<?php

declare(strict_types=1);

namespace App\Http\Requests\Admin;

use App\DTOs\Seo\SitemapControlData;
use App\Enums\SitemapChangeFreq;
use App\Models\CustomSitemapEntry;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

final class UpdateSitemapControlRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can('updateControl', CustomSitemapEntry::class) ?? false;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'type' => ['required', Rule::in(['product', 'page', 'category', 'custom'])],
            'id' => ['required', 'integer'],
            'include_in_sitemap' => ['required', 'boolean'],
            'priority' => ['nullable', 'numeric', 'min:0', 'max:1'],
            'change_freq' => ['nullable', Rule::in(SitemapChangeFreq::values())],
        ];
    }

    public function toDto(): SitemapControlData
    {
        /** @var array<string, mixed> $validated */
        $validated = $this->validated();

        return new SitemapControlData(
            type: (string) $validated['type'],
            id: (int) $validated['id'],
            includeInSitemap: (bool) $validated['include_in_sitemap'],
            priority: isset($validated['priority']) && $validated['priority'] !== '' ? (float) $validated['priority'] : null,
            changeFreq: isset($validated['change_freq']) && $validated['change_freq'] !== ''
                ? SitemapChangeFreq::from((string) $validated['change_freq'])
                : null,
        );
    }
}
