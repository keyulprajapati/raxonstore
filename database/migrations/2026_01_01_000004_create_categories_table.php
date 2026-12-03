<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('categories', function (Blueprint $table) {
            $table->id();
            $table->string('name', 100);
            $table->string('slug', 120)->unique();
            $table->text('description')->nullable();
            $table->string('image_url')->default('');
            $table->string('seo_title', 160)->default('');
            $table->text('seo_description')->nullable();
            $table->boolean('include_in_sitemap')->default(true);
            $table->float('sitemap_priority')->default(0.7);
            $table->enum('sitemap_change_freq', ['always', 'hourly', 'daily', 'weekly', 'monthly', 'yearly', 'never'])->default('weekly');
            $table->integer('sort_order')->default(0);
            $table->boolean('is_active')->default(true);
            $table->timestamps();

            $table->index(['is_active', 'sort_order']);
            $table->index('include_in_sitemap');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('categories');
    }
};
