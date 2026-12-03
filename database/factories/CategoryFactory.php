<?php

namespace Database\Factories;

use App\Models\Category;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<Category>
 */
class CategoryFactory extends Factory
{
    public function definition(): array
    {
        $name = fake()->unique()->words(2, true);

        return [
            'name' => ucwords($name),
            'slug' => Str::slug($name),
            'description' => fake()->sentence(),
            'image_url' => '/images/raxon/school-stationery/adjustable-study-table-green.png',
            'seo_title' => ucwords($name).' | Radiant',
            'seo_description' => fake()->sentence(),
            'include_in_sitemap' => true,
            'sitemap_priority' => 0.7,
            'sitemap_change_freq' => 'weekly',
            'sort_order' => 0,
            'is_active' => true,
        ];
    }
}
