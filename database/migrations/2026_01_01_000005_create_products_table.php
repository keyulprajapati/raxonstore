<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('products', function (Blueprint $table) {
            $table->id();
            $table->string('name', 260);
            $table->string('slug', 180)->unique();
            $table->string('sku', 64)->nullable()->unique();
            $table->text('short_description')->nullable();
            $table->longText('description')->nullable();
            $table->json('highlights')->nullable();
            $table->json('specifications')->nullable();
            $table->integer('display_price')->nullable();
            $table->string('currency', 6)->default('INR');
            $table->text('amazon_url')->nullable();
            $table->text('flipkart_url')->nullable();
            $table->string('thumbnail_url');
            $table->enum('status', ['ACTIVE', 'DRAFT', 'ARCHIVED'])->default('ACTIVE');
            $table->boolean('is_featured')->default(false);
            $table->integer('sort_order')->default(0);
            $table->foreignId('category_id')->nullable()->constrained('categories')->nullOnDelete();
            $table->string('seo_title', 160)->default('');
            $table->text('seo_description')->nullable();
            $table->text('seo_keywords')->nullable();
            $table->string('og_image')->default('');
            $table->string('canonical_url')->default('');
            $table->boolean('no_index')->default(false);
            $table->boolean('include_in_sitemap')->default(true);
            $table->float('sitemap_priority')->default(0.9);
            $table->enum('sitemap_change_freq', ['always', 'hourly', 'daily', 'weekly', 'monthly', 'yearly', 'never'])->default('weekly');
            $table->unsignedInteger('click_count')->default(0);
            $table->timestamps();

            $table->index(['status', 'is_featured', 'sort_order']);
            $table->index(['status', 'sort_order', 'created_at']);
            $table->index(['click_count', 'sort_order']);
            $table->index(['category_id', 'status']);
            $table->index(['include_in_sitemap', 'status']);
            $table->index('created_at');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('products');
    }
};
