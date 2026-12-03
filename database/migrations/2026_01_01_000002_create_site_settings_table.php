<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('site_settings', function (Blueprint $table) {
            $table->id();
            $table->string('setting_key')->unique()->default('default');
            $table->string('brand_name')->default('Radiant');
            $table->string('tagline')->default('Thoughtful Household & Workspace Essentials');
            $table->string('header_cta_label')->default('Explore Catalog');
            $table->string('header_cta_href')->default('/products');
            $table->text('header_nav_links');
            $table->string('hero_badge')->default('Official Storefront • Amazon & Flipkart');
            $table->string('hero_title')->default('Smart, Space-Saving Furniture & Organizers for Modern Homes');
            $table->text('hero_subtitle');
            $table->string('hero_image_url')->default('/images/hero-workspace.jpg');
            $table->string('hero_primary_cta_label')->default('Explore Products');
            $table->string('hero_primary_cta_href')->default('/products');
            $table->string('hero_secondary_cta_label')->default('About Radiant');
            $table->string('hero_secondary_cta_href')->default('/about');
            $table->string('site_url')->default('http://localhost:8000');
            $table->string('default_seo_title')->default('Radiant | Smart Laptop Tables, Wall Desks & Home Organizers');
            $table->string('title_template')->default('%s | Radiant');
            $table->text('default_seo_description');
            $table->string('default_og_image')->default('/images/products/laptop-table.jpg');
            $table->string('twitter_handle')->default('@radiantliving');
            $table->boolean('robots_allow_all')->default(true);
            $table->text('robots_disallow_paths');
            $table->text('footer_text');
            $table->string('footer_notice')->default('Direct marketplace redirect storefront — purchases complete on Amazon & Flipkart.');
            $table->text('footer_catalog_links');
            $table->text('footer_quick_links');
            $table->string('contact_email')->default('support@radiant.in');
            $table->string('amazon_store_url')->default('');
            $table->string('flipkart_store_url')->default('');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('site_settings');
    }
};
