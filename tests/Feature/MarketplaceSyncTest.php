<?php

declare(strict_types=1);

namespace Tests\Feature;

use App\Enums\UserRole;
use App\Models\MarketplaceConnection;
use App\Models\MarketplaceSyncLog;
use App\Models\Product;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

final class MarketplaceSyncTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_view_and_save_marketplace_credentials(): void
    {
        $admin = User::factory()->create(['role' => UserRole::OWNER]);

        $this->actingAs($admin)
            ->get(route('admin.marketplace-sync.index'))
            ->assertOk();

        $this->actingAs($admin)
            ->put(route('admin.marketplace-sync.update', 'amazon'), [
                'enabled' => true,
                'auto_sync_frequency' => 'hourly',
                'default_import_status' => 'ACTIVE',
                'client_id' => 'amzn1.client.test',
                'client_secret' => 'secret-123',
                'refresh_token' => 'Atzr|refresh-123',
                'seller_id' => 'SELLER123',
                'marketplace_id' => 'A21TJRUUN4KGV',
                'endpoint' => 'https://sellingpartnerapi-eu.amazon.com',
            ])
            ->assertRedirect();

        $conn = MarketplaceConnection::query()->where('platform', 'AMAZON')->firstOrFail();
        $this->assertTrue($conn->enabled);
        $this->assertSame('hourly', $conn->auto_sync_frequency);
        $this->assertSame('ACTIVE', $conn->default_import_status);
        $this->assertSame('secret-123', $conn->resolvedCredentials()['client_secret']);

        $this->actingAs($admin)
            ->post(route('admin.marketplace-sync.sync', 'flipkart'))
            ->assertNotFound();
    }

    public function test_amazon_sync_creates_and_updates_products_by_asin_and_sku(): void
    {
        $admin = User::factory()->create(['role' => UserRole::ADMIN]);

        MarketplaceConnection::query()->create([
            'platform' => 'AMAZON',
            'enabled' => true,
            'auto_sync_frequency' => 'daily',
            'default_import_status' => 'ACTIVE',
            'credentials' => [
                'client_id' => 'amzn-id',
                'client_secret' => 'amzn-secret',
                'refresh_token' => 'amzn-refresh',
                'seller_id' => 'SELLER1',
                'marketplace_id' => 'A21TJRUUN4KGV',
                'endpoint' => 'https://sellingpartnerapi-eu.amazon.com',
            ],
        ]);

        $tsvInStock = implode("\n", [
            "item-name\titem-description\tseller-sku\tasin1\tquantity\timage-url\tstatus",
            "Radiant Study Desk\tErgonomic wooden desk\tRAD-DESK-01\tB09TEST001\t5\thttps://example.com/desk.jpg\tActive",
        ]);

        $tsvOutOfStock = implode("\n", [
            "item-name\titem-description\tseller-sku\tasin1\tquantity\timage-url\tstatus",
            "Radiant Study Desk\tErgonomic wooden desk\tRAD-DESK-01\tB09TEST001\t0\thttps://example.com/desk.jpg\tActive",
        ]);

        Http::fake([
            'https://api.amazon.com/auth/o2/token' => Http::response(['access_token' => 'lwa-token', 'expires_in' => 3600]),
            'https://sellingpartnerapi-eu.amazon.com/reports/2021-06-30/reports' => Http::sequence()
                ->push(['reportId' => 'rep-1'])
                ->push(['reportId' => 'rep-2'])
                ->push(['reportId' => 'rep-2']),
            'https://sellingpartnerapi-eu.amazon.com/reports/2021-06-30/reports/rep-1' => Http::response([
                'processingStatus' => 'DONE',
                'reportDocumentId' => 'doc-1',
            ]),
            'https://sellingpartnerapi-eu.amazon.com/reports/2021-06-30/documents/doc-1' => Http::response([
                'url' => 'https://reports.example.com/listings.tsv',
            ]),
            'https://reports.example.com/listings.tsv' => Http::response($tsvInStock),
            'https://sellingpartnerapi-eu.amazon.com/reports/2021-06-30/reports/rep-2' => Http::response([
                'processingStatus' => 'DONE',
                'reportDocumentId' => 'doc-2',
            ]),
            'https://sellingpartnerapi-eu.amazon.com/reports/2021-06-30/documents/doc-2' => Http::response([
                'url' => 'https://reports.example.com/listings-2.tsv',
            ]),
            'https://reports.example.com/listings-2.tsv' => Http::response($tsvOutOfStock),
            'https://sellingpartnerapi-eu.amazon.com/catalog/2022-04-01/items/B09TEST001*' => Http::response([
                'summaries' => [[
                    'browseClassification' => ['displayName' => 'Study Tables'],
                ]],
                'attributes' => [
                    'bullet_point' => [['value' => 'Solid pine frame']],
                    'product_description' => [['value' => 'Full catalog description']],
                ],
                'images' => [[
                    'images' => [
                        ['variant' => 'MAIN', 'link' => 'https://example.com/desk-hd.jpg'],
                    ],
                ]],
            ]),
        ]);

        $this->actingAs($admin)
            ->post(route('admin.marketplace-sync.sync', 'amazon'))
            ->assertRedirect();

        $product = Product::query()->where('sku', 'RAD-DESK-01')->firstOrFail();
        $this->assertSame('B09TEST001', $product->amazon_asin);
        $this->assertSame('https://www.amazon.in/dp/B09TEST001', $product->amazon_url);
        $this->assertSame(['Solid pine frame'], $product->highlights);
        $this->assertSame('Study Tables', $product->category?->name);
        $this->assertSame(\App\Enums\ProductStatus::ACTIVE, $product->status);

        // Re-sync when stock drops to 0: must not duplicate and must move to DRAFT
        $this->actingAs($admin)
            ->post(route('admin.marketplace-sync.sync', 'amazon'))
            ->assertRedirect();

        $this->assertSame(1, Product::query()->count());
        $product->refresh();
        $this->assertSame(\App\Enums\ProductStatus::DRAFT, $product->status);

        // If an active Amazon product disappears from Amazon listings report completely, move it to DRAFT
        $removedProduct = Product::factory()->create([
            'sku' => 'RAD-REMOVED-01',
            'amazon_asin' => 'B09REMOVED',
            'amazon_url' => 'https://www.amazon.in/dp/B09REMOVED',
            'status' => \App\Enums\ProductStatus::ACTIVE,
            'category_id' => $product->category_id,
        ]);

        $this->actingAs($admin)
            ->post(route('admin.marketplace-sync.sync', 'amazon'))
            ->assertRedirect();

        $removedProduct->refresh();
        $this->assertSame(\App\Enums\ProductStatus::DRAFT, $removedProduct->status);
    }

    public function test_stored_secrets_are_exposed_to_owner_and_admin_only(): void
    {
        MarketplaceConnection::query()->create([
            'platform' => 'AMAZON',
            'enabled' => true,
            'auto_sync_frequency' => 'daily',
            'default_import_status' => 'ACTIVE',
            'credentials' => [
                'client_id' => 'amzn-id',
                'client_secret' => 'top-secret-key',
                'refresh_token' => 'Atzr|secret-refresh-token',
                'seller_id' => 'SELLER1',
                'marketplace_id' => 'A21TJRUUN4KGV',
                'endpoint' => 'https://sellingpartnerapi-eu.amazon.com',
            ],
        ]);

        foreach ([UserRole::OWNER, UserRole::ADMIN] as $role) {
            $adminUser = User::factory()->create(['role' => $role]);

            $this->actingAs($adminUser)
                ->get(route('admin.marketplace-sync.index'))
                ->assertOk()
                ->assertInertia(fn (Assert $page) => $page
                    ->component('Admin/MarketplaceSync')
                    ->where('connections.0.fields.client_secret', 'top-secret-key')
                    ->where('connections.0.fields.refresh_token', 'Atzr|secret-refresh-token')
                    ->where('connections.0.fields.has_client_secret', true)
                    ->where('connections.0.fields.has_refresh_token', true)
                );
        }

        $staffUser = User::factory()->create(['role' => UserRole::STAFF]);

        $this->actingAs($staffUser)
            ->get(route('admin.marketplace-sync.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Admin/MarketplaceSync')
                ->where('connections.0.fields.client_secret', '')
                ->where('connections.0.fields.refresh_token', '')
                ->where('connections.0.fields.has_client_secret', true)
                ->where('connections.0.fields.has_refresh_token', true)
            );
    }

    public function test_sync_logs_and_dashboard_top_products_are_paginated_with_timestamps(): void
    {
        $admin = User::factory()->create(['role' => UserRole::ADMIN]);

        for ($i = 1; $i <= 12; $i++) {
            MarketplaceSyncLog::query()->create([
                'platform' => 'AMAZON',
                'triggered_by' => 'manual',
                'status' => 'SUCCESS',
                'fetched_count' => $i,
                'created_count' => 1,
                'updated_count' => 0,
                'skipped_count' => 0,
                'started_at' => now()->subMinutes(20 - $i),
                'finished_at' => now()->subMinutes(20 - $i)->addSeconds(15),
            ]);
        }

        $this->actingAs($admin)
            ->get(route('admin.marketplace-sync.index', ['page' => 2, 'pageSize' => 10]))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Admin/MarketplaceSync')
                ->has('logs', 2)
                ->where('logsPage', 2)
                ->where('logsPageSize', 10)
                ->where('logsTotal', 12)
                ->where('logs.0.started_at', fn ($v) => is_string($v) && $v !== '')
                ->where('logs.0.finished_at', fn ($v) => is_string($v) && $v !== '')
            );

        Product::factory()->count(7)->create(['status' => \App\Enums\ProductStatus::ACTIVE]);

        $this->actingAs($admin)
            ->get(route('admin.dashboard', ['page' => 2, 'pageSize' => 5]))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Admin/Dashboard')
                ->has('stats.topProducts', 2)
                ->where('stats.topProductsPage', 2)
                ->where('stats.topProductsPageSize', 5)
                ->where('stats.topProductsTotal', 7)
            );
    }

    public function test_sync_does_not_override_existing_product_or_assigned_category(): void
    {
        $admin = User::factory()->create(['role' => UserRole::ADMIN]);

        MarketplaceConnection::query()->create([
            'platform' => 'AMAZON',
            'enabled' => true,
            'auto_sync_frequency' => 'hourly',
            'default_import_status' => 'ACTIVE',
            'credentials' => [
                'client_id' => 'amzn-id',
                'client_secret' => 'amzn-secret',
                'refresh_token' => 'amzn-refresh',
                'seller_id' => 'SELLER1',
                'marketplace_id' => 'A21TJRUUN4KGV',
                'endpoint' => 'https://sellingpartnerapi-eu.amazon.com',
            ],
        ]);

        $customCategory = \App\Models\Category::factory()->create([
            'name' => 'Custom Desk Organizers',
            'slug' => 'custom-desk-organizers',
            'image_url' => '/images/custom-cat.png',
        ]);

        $existingProduct = Product::factory()->create([
            'name' => 'Custom Edited Title',
            'sku' => 'RAD-CUSTOM-01',
            'amazon_asin' => 'B09CUSTOM1',
            'amazon_url' => 'https://www.amazon.in/dp/B09CUSTOM1',
            'short_description' => 'Manual short copy',
            'description' => 'Manual full copy',
            'highlights' => ['Manual highlight'],
            'thumbnail_url' => '/images/manual-thumb.png',
            'status' => \App\Enums\ProductStatus::ARCHIVED,
            'category_id' => $customCategory->id,
        ]);

        $tsv = implode("\n", [
            "item-name\titem-description\tseller-sku\tasin1\tquantity\timage-url\tstatus",
            "Amazon Raw Title\tAmazon Raw Desc\tRAD-CUSTOM-01\tB09CUSTOM1\t10\thttps://example.com/amz.jpg\tActive",
        ]);

        Http::fake([
            'https://api.amazon.com/auth/o2/token' => Http::response(['access_token' => 'lwa-token', 'expires_in' => 3600]),
            'https://sellingpartnerapi-eu.amazon.com/reports/2021-06-30/reports' => Http::response(['reportId' => 'rep-c1']),
            'https://sellingpartnerapi-eu.amazon.com/reports/2021-06-30/reports/rep-c1' => Http::response([
                'processingStatus' => 'DONE',
                'reportDocumentId' => 'doc-c1',
            ]),
            'https://sellingpartnerapi-eu.amazon.com/reports/2021-06-30/documents/doc-c1' => Http::response([
                'url' => 'https://reports.example.com/listings-custom.tsv',
            ]),
            'https://reports.example.com/listings-custom.tsv' => Http::response($tsv),
            'https://sellingpartnerapi-eu.amazon.com/catalog/2022-04-01/items/B09CUSTOM1*' => Http::response([
                'summaries' => [[
                    'browseClassification' => ['displayName' => 'Amazon Study Tables'],
                ]],
                'attributes' => [
                    'bullet_point' => [['value' => 'Amazon bullet']],
                    'product_description' => [['value' => 'Amazon catalog description']],
                ],
                'images' => [[
                    'images' => [
                        ['variant' => 'MAIN', 'link' => 'https://example.com/amz-hd.jpg'],
                    ],
                ]],
            ]),
        ]);

        $this->actingAs($admin)
            ->post(route('admin.marketplace-sync.sync', 'amazon'))
            ->assertRedirect();

        $existingProduct->refresh();
        $customCategory->refresh();

        $this->assertSame('Custom Edited Title', $existingProduct->name);
        $this->assertSame('Manual short copy', $existingProduct->short_description);
        $this->assertSame('Manual full copy', $existingProduct->description);
        $this->assertSame(['Manual highlight'], $existingProduct->highlights);
        $this->assertSame('/images/manual-thumb.png', $existingProduct->thumbnail_url);
        $this->assertSame(\App\Enums\ProductStatus::ARCHIVED, $existingProduct->status);
        $this->assertSame($customCategory->id, $existingProduct->category_id);
        $this->assertSame('/images/custom-cat.png', $customCategory->image_url);
        $this->assertDatabaseMissing('categories', ['slug' => 'amazon-study-tables']);
    }
}
