<?php

namespace Database\Factories;

use App\Models\Category;
use App\Models\Product;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<Product>
 */
class ProductFactory extends Factory
{
    public function definition(): array
    {
        $name = fake()->unique()->words(4, true);

        return [
            'name' => ucwords($name),
            'slug' => Str::slug($name),
            'sku' => 'RAD-'.strtoupper(fake()->unique()->bothify('???-###')),
            'short_description' => fake()->sentence(),
            'description' => fake()->paragraph(),
            'highlights' => [fake()->sentence(), fake()->sentence()],
            'specifications' => [['label' => 'Brand', 'value' => 'Radiant']],
            'amazon_url' => 'https://www.amazon.in/dp/B0EXAMPLE1',
            'flipkart_url' => '',
            'thumbnail_url' => '/images/raxon/school-stationery/adjustable-study-table-green.png',
            'status' => 'ACTIVE',
            'is_featured' => false,
            'sort_order' => 0,
            'category_id' => Category::factory(),
            'seo_title' => ucwords($name),
            'seo_description' => fake()->sentence(),
            'seo_keywords' => 'radiant, workspace',
            'og_image' => '/images/raxon/school-stationery/adjustable-study-table-green.png',
            'canonical_url' => '',
            'no_index' => false,
            'include_in_sitemap' => true,
            'sitemap_priority' => 0.9,
            'sitemap_change_freq' => 'weekly',
            'click_count' => 0,
        ];
    }
}
