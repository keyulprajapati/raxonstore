<?php

declare(strict_types=1);

namespace App\Http\Requests\Admin;

use App\DTOs\Seo\PageSeoData;
use App\Enums\SitemapChangeFreq;
use App\Http\Requests\Concerns\HasRadiantValidationRules;
use App\Models\PageSeo;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

final class PageSeoRequest extends FormRequest
{
    use HasRadiantValidationRules;

    public function authorize(): bool
    {
        return $this->user()?->can('upsert', PageSeo::class) ?? false;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        $id = $this->input('id');

        return [
            'id' => ['nullable', 'integer', 'exists:page_seos,id'],
            'page_key' => [
                'required',
                'string',
                'min:2',
                'max:60',
                'regex:/^[a-z0-9_-]+$/',
                Rule::unique('page_seos', 'page_key')->ignore($id),
            ],
            'path' => [
                'required',
                'string',
                'min:1',
                'max:200',
                'starts_with:/',
                Rule::unique('page_seos', 'path')->ignore($id),
            ],
            'title' => ['required', 'string', 'min:2', 'max:140'],
            'seo_title' => ['required', 'string', 'min:2', 'max:160'],
            'seo_description' => ['required', 'string', 'min:10', 'max:320'],
            'seo_keywords' => ['nullable', 'string', 'max:300'],
            'og_title' => ['nullable', 'string', 'max:160'],
            'og_description' => ['nullable', 'string', 'max:320'],
            'og_image' => $this->mediaOrUrlRules(false),
            'canonical_url' => $this->optionalHttpUrlRules(),
            'no_index' => ['boolean'],
            'no_follow' => ['boolean'],
            'structured_data_json' => ['nullable', 'string', 'max:10000'],
            'hero_headline' => ['nullable', 'string', 'max:240'],
            'hero_body' => ['nullable', 'string', 'max:1500'],
            'include_in_sitemap' => ['boolean'],
            'sitemap_priority' => ['numeric', 'min:0', 'max:1'],
            'sitemap_change_freq' => ['required', Rule::in(SitemapChangeFreq::values())],
        ];
    }

    public function toDto(): PageSeoData
    {
        /** @var array<string, mixed> $validated */
        $validated = $this->validated();

        return new PageSeoData(
            id: isset($validated['id']) && $validated['id'] !== '' ? (int) $validated['id'] : null,
            pageKey: (string) $validated['page_key'],
            path: (string) $validated['path'],
            title: (string) $validated['title'],
            seoTitle: (string) $validated['seo_title'],
            seoDescription: (string) $validated['seo_description'],
            seoKeywords: (string) ($validated['seo_keywords'] ?? ''),
            ogTitle: (string) ($validated['og_title'] ?? ''),
            ogDescription: (string) ($validated['og_description'] ?? ''),
            ogImage: (string) ($validated['og_image'] ?? ''),
            canonicalUrl: (string) ($validated['canonical_url'] ?? ''),
            noIndex: (bool) ($validated['no_index'] ?? false),
            noFollow: (bool) ($validated['no_follow'] ?? false),
            structuredDataJson: isset($validated['structured_data_json']) && $validated['structured_data_json'] !== ''
                ? (string) $validated['structured_data_json']
                : null,
            heroHeadline: (string) ($validated['hero_headline'] ?? ''),
            heroBody: (string) ($validated['hero_body'] ?? ''),
            includeInSitemap: (bool) ($validated['include_in_sitemap'] ?? true),
            sitemapPriority: (float) ($validated['sitemap_priority'] ?? 0.8),
            sitemapChangeFreq: SitemapChangeFreq::from((string) $validated['sitemap_change_freq']),
        );
    }
}
