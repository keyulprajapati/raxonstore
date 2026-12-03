<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('page_seos', function (Blueprint $table) {
            $table->id();
            $table->string('page_key', 60)->unique();
            $table->string('path', 200)->unique();
            $table->string('title', 140);
            $table->string('seo_title', 160);
            $table->text('seo_description');
            $table->text('seo_keywords')->nullable();
            $table->string('og_title', 160)->default('');
            $table->text('og_description')->nullable();
            $table->string('og_image')->default('');
            $table->string('canonical_url')->default('');
            $table->boolean('no_index')->default(false);
            $table->boolean('no_follow')->default(false);
            $table->longText('structured_data_json')->nullable();
            $table->string('hero_headline', 240)->default('');
            $table->text('hero_body')->nullable();
            $table->boolean('include_in_sitemap')->default(true);
            $table->float('sitemap_priority')->default(0.8);
            $table->enum('sitemap_change_freq', ['always', 'hourly', 'daily', 'weekly', 'monthly', 'yearly', 'never'])->default('weekly');
            $table->timestamps();

            $table->index('include_in_sitemap');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('page_seos');
    }
};
