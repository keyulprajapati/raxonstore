<?php

namespace Database\Factories;

use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\MediaAsset>
 */
class MediaAssetFactory extends Factory
{
    public function definition(): array
    {
        $filename = fake()->unique()->slug().'.jpg';

        return [
            'filename' => $filename,
            'original_name' => $filename,
            'mime_type' => 'image/jpeg',
            'size_bytes' => fake()->numberBetween(10240, 524288),
            'url' => '/api/uploads/products/'.$filename,
            'folder' => 'products',
            'alt' => fake()->words(3, true),
        ];
    }
}
