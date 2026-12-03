<?php

declare(strict_types=1);

namespace App\Http\Requests\Admin;

use App\DTOs\Catalog\ProductData;
use App\DTOs\Catalog\ProductImageData;
use App\DTOs\Catalog\ProductSpecData;
use App\Enums\ProductStatus;
use App\Enums\SitemapChangeFreq;
use App\Http\Requests\Concerns\HasRadiantValidationRules;
use App\Models\Product;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

final class ProductRequest extends FormRequest
{
    use HasRadiantValidationRules;

    public function authorize(): bool
    {
        $product = $this->route('product');

        if ($product instanceof Product) {
            return $this->user()?->can('update', $product) ?? false;
        }

        return $this->user()?->can('create', Product::class) ?? false;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        $product = $this->route('product');
        $productId = $product instanceof Product ? $product->id : null;

        return [
            'name' => ['required', 'string', 'min:3', 'max:260'],
            'slug' => [
                'required',
                'string',
                'min:2',
                'max:180',
                'regex:/^[a-z0-9]+(?:-[a-z0-9]+)*$/',
                Rule::unique('products', 'slug')->ignore($productId),
            ],
            'sku' => [
                'nullable',
                'string',
                'max:64',
                Rule::unique('products', 'sku')->ignore($productId),
            ],
            'short_description' => ['nullable', 'string', 'max:320'],
            'description' => ['nullable', 'string', 'max:5000'],
            'highlights' => ['nullable', 'array', 'max:12'],
            'highlights.*' => ['required', 'string', 'min:1', 'max:200'],
            'specifications' => ['nullable', 'array', 'max:20'],
            'specifications.*.label' => ['required', 'string', 'min:1', 'max:80'],
            'specifications.*.value' => ['required', 'string', 'min:1', 'max:160'],
            'amazon_url' => $this->optionalHttpUrlRules(),
            'flipkart_url' => $this->optionalHttpUrlRules(),
            'thumbnail_url' => $this->mediaOrUrlRules(true),
            'images' => ['nullable', 'array', 'max:12'],
            'images.*.url' => $this->mediaOrUrlRules(true),
            'images.*.alt' => ['nullable', 'string', 'max:160'],
            'status' => ['required', Rule::in(ProductStatus::values())],
            'is_featured' => ['boolean'],
            'sort_order' => ['integer', 'min:0', 'max:9999'],
            'category_id' => ['nullable', 'integer', 'exists:categories,id'],
            'seo_title' => ['nullable', 'string', 'max:160'],
            'seo_description' => ['nullable', 'string', 'max:320'],
            'seo_keywords' => ['nullable', 'string', 'max:300'],
            'og_image' => $this->mediaOrUrlRules(false),
            'canonical_url' => $this->optionalHttpUrlRules(),
            'no_index' => ['boolean'],
            'include_in_sitemap' => ['boolean'],
            'sitemap_priority' => ['numeric', 'min:0', 'max:1'],
            'sitemap_change_freq' => ['required', Rule::in(SitemapChangeFreq::values())],
        ];
    }

    public function toDto(): ProductData
    {
        /** @var array<string, mixed> $validated */
        $validated = $this->validated();

        $highlights = array_values(array_map(
            static fn (mixed $item): string => (string) $item,
            $validated['highlights'] ?? [],
        ));

        $specifications = array_values(array_map(
            static fn (array $spec): ProductSpecData => new ProductSpecData(
                label: (string) $spec['label'],
                value: (string) $spec['value'],
            ),
            $validated['specifications'] ?? [],
        ));

        $images = array_values(array_map(
            static fn (array $image): ProductImageData => new ProductImageData(
                url: (string) $image['url'],
                alt: (string) ($image['alt'] ?? ''),
            ),
            $validated['images'] ?? [],
        ));

        return new ProductData(
            name: (string) $validated['name'],
            slug: (string) $validated['slug'],
            sku: isset($validated['sku']) && $validated['sku'] !== '' ? (string) $validated['sku'] : null,
            shortDescription: (string) ($validated['short_description'] ?? ''),
            description: (string) ($validated['description'] ?? ''),
            highlights: $highlights,
            specifications: $specifications,
            amazonUrl: isset($validated['amazon_url']) && $validated['amazon_url'] !== '' ? (string) $validated['amazon_url'] : null,
            flipkartUrl: isset($validated['flipkart_url']) && $validated['flipkart_url'] !== '' ? (string) $validated['flipkart_url'] : null,
            thumbnailUrl: (string) $validated['thumbnail_url'],
            images: $images,
            status: ProductStatus::from((string) ($validated['status'] ?? ProductStatus::ACTIVE->value)),
            isFeatured: (bool) ($validated['is_featured'] ?? false),
            sortOrder: (int) ($validated['sort_order'] ?? 0),
            categoryId: isset($validated['category_id']) && $validated['category_id'] !== '' ? (int) $validated['category_id'] : null,
            seoTitle: (string) ($validated['seo_title'] ?? ''),
            seoDescription: (string) ($validated['seo_description'] ?? ''),
            seoKeywords: (string) ($validated['seo_keywords'] ?? ''),
            ogImage: (string) ($validated['og_image'] ?? ''),
            canonicalUrl: (string) ($validated['canonical_url'] ?? ''),
            noIndex: (bool) ($validated['no_index'] ?? false),
            includeInSitemap: (bool) ($validated['include_in_sitemap'] ?? true),
            sitemapPriority: (float) ($validated['sitemap_priority'] ?? 0.9),
            sitemapChangeFreq: SitemapChangeFreq::from((string) ($validated['sitemap_change_freq'] ?? SitemapChangeFreq::WEEKLY->value)),
        );
    }
}
