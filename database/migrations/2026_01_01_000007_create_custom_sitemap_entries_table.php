<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('custom_sitemap_entries', function (Blueprint $table) {
            $table->id();
            $table->string('path', 240)->unique();
            $table->string('label', 120)->default('');
            $table->float('priority')->default(0.6);
            $table->enum('change_freq', ['always', 'hourly', 'daily', 'weekly', 'monthly', 'yearly', 'never'])->default('monthly');
            $table->boolean('is_active')->default(true);
            $table->timestamp('last_modified')->useCurrent();
            $table->timestamps();

            $table->index('is_active');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('custom_sitemap_entries');
    }
};
