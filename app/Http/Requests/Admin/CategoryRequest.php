<?php

declare(strict_types=1);

namespace App\Http\Requests\Admin;

use App\DTOs\Catalog\CategoryData;
use App\Enums\SitemapChangeFreq;
use App\Http\Requests\Concerns\HasRadiantValidationRules;
use App\Models\Category;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

final class CategoryRequest extends FormRequest
{
    use HasRadiantValidationRules;

    public function authorize(): bool
    {
        $category = $this->route('category');

        if ($category instanceof Category) {
            return $this->user()?->can('update', $category) ?? false;
        }

        return $this->user()?->can('create', Category::class) ?? false;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        $category = $this->route('category');
        $categoryId = $category instanceof Category ? $category->id : null;

        return [
            'name' => ['required', 'string', 'min:2', 'max:100'],
            'slug' => [
                'required',
                'string',
                'min:2',
                'max:120',
                'regex:/^[a-z0-9]+(?:-[a-z0-9]+)*$/',
                Rule::unique('categories', 'slug')->ignore($categoryId),
            ],
            'description' => ['nullable', 'string', 'max:500'],
            'image_url' => $this->mediaOrUrlRules(false),
            'seo_title' => ['nullable', 'string', 'max:160'],
            'seo_description' => ['nullable', 'string', 'max:320'],
            'include_in_sitemap' => ['boolean'],
            'sitemap_priority' => ['numeric', 'min:0', 'max:1'],
            'sitemap_change_freq' => ['required', Rule::in(SitemapChangeFreq::values())],
            'sort_order' => ['integer', 'min:0', 'max:999'],
            'is_active' => ['boolean'],
        ];
    }

    public function toDto(): CategoryData
    {
        /** @var array<string, mixed> $validated */
        $validated = $this->validated();

        return new CategoryData(
            name: (string) $validated['name'],
            slug: (string) $validated['slug'],
            description: isset($validated['description']) && $validated['description'] !== '' ? (string) $validated['description'] : null,
            imageUrl: (string) ($validated['image_url'] ?? ''),
            seoTitle: (string) ($validated['seo_title'] ?? ''),
            seoDescription: (string) ($validated['seo_description'] ?? ''),
            includeInSitemap: (bool) ($validated['include_in_sitemap'] ?? true),
            sitemapPriority: (float) ($validated['sitemap_priority'] ?? 0.8),
            sitemapChangeFreq: SitemapChangeFreq::from((string) ($validated['sitemap_change_freq'] ?? SitemapChangeFreq::WEEKLY->value)),
            sortOrder: (int) ($validated['sort_order'] ?? 0),
            isActive: (bool) ($validated['is_active'] ?? true),
        );
    }
}
