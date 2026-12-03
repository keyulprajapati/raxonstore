<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('products', function (Blueprint $table): void {
            $columns = array_values(array_filter(
                ['display_price', 'currency'],
                static fn (string $column): bool => Schema::hasColumn('products', $column),
            ));

            if ($columns !== []) {
                $table->dropColumn($columns);
            }
        });
    }

    public function down(): void
    {
        Schema::table('products', function (Blueprint $table): void {
            if (! Schema::hasColumn('products', 'display_price')) {
                $table->integer('display_price')->nullable()->after('specifications');
            }
            if (! Schema::hasColumn('products', 'currency')) {
                $table->string('currency', 6)->default('INR')->after('display_price');
            }
        });
    }
};
