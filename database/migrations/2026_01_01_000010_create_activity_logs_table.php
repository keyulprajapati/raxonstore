<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('activity_logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->enum('action', ['CREATE', 'UPDATE', 'DELETE', 'UPLOAD', 'LOGIN']);
            $table->enum('entity', ['PRODUCT', 'CATEGORY', 'PAGE_SEO', 'SITEMAP', 'SETTING', 'MEDIA']);
            $table->string('entity_id', 64)->default('');
            $table->text('summary');
            $table->timestamp('created_at')->useCurrent();

            $table->index(['user_id', 'created_at']);
            $table->index('created_at');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('activity_logs');
    }
};
