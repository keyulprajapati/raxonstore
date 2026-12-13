<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('site_settings', function (Blueprint $table): void {
            $table->string('ga4_property_id', 32)->nullable()->after('amazon_store_url');
            $table->string('ga4_measurement_id', 32)->nullable()->after('ga4_property_id');
        });
    }

    public function down(): void
    {
        Schema::table('site_settings', function (Blueprint $table): void {
            $table->dropColumn(['ga4_property_id', 'ga4_measurement_id']);
        });
    }
};
