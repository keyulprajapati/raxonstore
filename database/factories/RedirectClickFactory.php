<?php

namespace Database\Factories;

use App\Models\Product;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\RedirectClick>
 */
class RedirectClickFactory extends Factory
{
    public function definition(): array
    {
        return [
            'product_id' => Product::factory(),
            'platform' => fake()->randomElement(['AMAZON', 'FLIPKART']),
            'target_url' => 'https://www.amazon.in/dp/B0EXAMPLE1',
            'referrer' => '',
            'user_agent' => 'Mozilla/5.0',
            'created_at' => now(),
        ];
    }
}
