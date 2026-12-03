<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Product;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\File;

class RaxonCatalogSeeder extends Seeder
{
    public function run(): void
    {
        $jsonPath = database_path('seeders/data/raxon-catalog.json');
        if (!File::exists($jsonPath)) {
            return;
        }

        /** @var list<array<string, mixed>> $categories */
        $categories = json_decode(File::get($jsonPath), true) ?? [];

        foreach ($categories as $catData) {
            $category = Category::firstOrCreate(
                ['slug' => $catData['slug']],
                [
                    'name' => $catData['name'],
                    'description' => $catData['description'] ?? '',
                    'image_url' => $catData['image_url'] ?? '',
                    'seo_title' => $catData['name'] . ' | Radiant',
                    'seo_description' => $catData['description'] ?? '',
                    'include_in_sitemap' => true,
                    'sitemap_priority' => 0.7,
                    'sitemap_change_freq' => 'weekly',
                    'sort_order' => (int) ($catData['sort_order'] ?? 10),
                    'is_active' => true,
                ]
            );

            foreach ($catData['products'] ?? [] as $prodData) {
                if (Product::where('slug', $prodData['slug'])->exists()) {
                    continue;
                }

                $sku = $prodData['sku'] ?? null;
                if ($sku && Product::where('sku', $sku)->exists()) {
                    $sku = $sku . '-' . substr(md5($prodData['slug']), 0, 4);
                }

                $product = Product::create([
                    'name' => $prodData['name'],
                    'slug' => $prodData['slug'],
                    'sku' => $sku,
                    'short_description' => $prodData['short_description'] ?? '',
                    'description' => $prodData['description'] ?? '',
                    'highlights' => $prodData['highlights'] ?? [],
                    'specifications' => $prodData['specifications'] ?? [],
                    'amazon_url' => null,
                    'flipkart_url' => null,
                    'thumbnail_url' => $prodData['thumbnail_url'],
                    'status' => $prodData['status'] ?? 'ACTIVE',
                    'is_featured' => (bool) ($prodData['is_featured'] ?? false),
                    'sort_order' => (int) ($prodData['sort_order'] ?? 100),
                    'category_id' => $category->id,
                    'seo_title' => $prodData['seo_title'] ?? $prodData['name'],
                    'seo_description' => $prodData['seo_description'] ?? '',
                    'seo_keywords' => $prodData['seo_keywords'] ?? '',
                    'og_image' => $prodData['thumbnail_url'],
                    'include_in_sitemap' => true,
                    'sitemap_priority' => 0.9,
                    'sitemap_change_freq' => 'weekly',
                ]);

                foreach ($prodData['images'] ?? [] as $index => $img) {
                    $product->images()->create([
                        'url' => $img['url'],
                        'alt' => $img['alt'] ?? $prodData['name'],
                        'sort_order' => $index,
                    ]);
                }
            }
        }
    }
}
