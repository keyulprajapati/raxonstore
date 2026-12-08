<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('products', function (Blueprint $table): void {
            $table->index('name', 'products_name_idx');
            $table->index(['status', 'amazon_asin'], 'products_status_asin_idx');
            $table->index(['status', 'include_in_sitemap', 'no_index', 'sort_order'], 'products_sitemap_idx');
        });

        Schema::table('categories', function (Blueprint $table): void {
            $table->index(['is_active', 'sort_order', 'name'], 'categories_active_sort_name_idx');
            $table->index(['include_in_sitemap', 'is_active', 'sort_order'], 'categories_sitemap_idx');
        });

        Schema::table('marketplace_sync_logs', function (Blueprint $table): void {
            $table->index(['platform', 'created_at'], 'marketplace_sync_logs_platform_created_idx');
            $table->index(['status', 'started_at'], 'marketplace_sync_logs_status_started_idx');
        });
    }

    public function down(): void
    {
        Schema::table('products', function (Blueprint $table): void {
            $table->dropIndex('products_name_idx');
            $table->dropIndex('products_status_asin_idx');
            $table->dropIndex('products_sitemap_idx');
        });

        Schema::table('categories', function (Blueprint $table): void {
            $table->dropIndex('categories_active_sort_name_idx');
            $table->dropIndex('categories_sitemap_idx');
        });

        Schema::table('marketplace_sync_logs', function (Blueprint $table): void {
            $table->dropIndex('marketplace_sync_logs_platform_created_idx');
            $table->dropIndex('marketplace_sync_logs_status_started_idx');
        });
    }
};
