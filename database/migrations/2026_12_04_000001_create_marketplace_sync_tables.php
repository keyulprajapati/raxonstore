<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('marketplace_connections', function (Blueprint $table): void {
            $table->id();
            $table->string('platform', 32)->unique();
            $table->boolean('enabled')->default(false);
            $table->text('credentials')->nullable();
            $table->string('auto_sync_frequency', 24)->default('daily');
            $table->string('default_import_status', 24)->default('DRAFT');
            $table->timestamp('last_synced_at')->nullable();
            $table->string('last_status', 24)->nullable();
            $table->json('last_summary')->nullable();
            $table->timestamps();
        });

        Schema::create('marketplace_sync_logs', function (Blueprint $table): void {
            $table->id();
            $table->string('platform', 32)->index();
            $table->string('triggered_by', 24)->default('manual');
            $table->string('status', 24)->default('RUNNING');
            $table->unsignedInteger('fetched_count')->default(0);
            $table->unsignedInteger('created_count')->default(0);
            $table->unsignedInteger('updated_count')->default(0);
            $table->unsignedInteger('skipped_count')->default(0);
            $table->text('error_message')->nullable();
            $table->timestamp('started_at')->nullable();
            $table->timestamp('finished_at')->nullable();
            $table->timestamps();
        });

        Schema::table('products', function (Blueprint $table): void {
            $table->string('amazon_asin', 32)->nullable()->after('sku')->index();
            $table->string('flipkart_fsn', 64)->nullable()->after('amazon_asin')->index();
        });
    }

    public function down(): void
    {
        Schema::table('products', function (Blueprint $table): void {
            $table->dropIndex(['amazon_asin']);
            $table->dropIndex(['flipkart_fsn']);
            $table->dropColumn(['amazon_asin', 'flipkart_fsn']);
        });

        Schema::dropIfExists('marketplace_sync_logs');
        Schema::dropIfExists('marketplace_connections');
    }
};
