<?php

declare(strict_types=1);

namespace Tests\Feature;

use App\Enums\UserRole;
use App\Models\MarketplaceConnection;
use App\Models\Product;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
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
    }

    public function test_amazon_and_flipkart_sync_create_and_merge_products_by_sku(): void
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

        MarketplaceConnection::query()->create([
            'platform' => 'FLIPKART',
            'enabled' => true,
            'auto_sync_frequency' => 'daily',
            'default_import_status' => 'DRAFT',
            'credentials' => [
                'app_id' => 'fk-app',
                'app_secret' => 'fk-secret',
                'base_url' => 'https://api.flipkart.net/sellers',
                'oauth_url' => 'https://api.flipkart.net/oauth-service/oauth/token',
            ],
        ]);

        $tsv = implode("\n", [
            "item-name\titem-description\tseller-sku\tasin1\timage-url\tstatus",
            "Radiant Study Desk\tErgonomic wooden desk\tRAD-DESK-01\tB09TEST001\thttps://example.com/desk.jpg\tActive",
        ]);

        Http::fake([
            'https://api.amazon.com/auth/o2/token' => Http::response(['access_token' => 'lwa-token', 'expires_in' => 3600]),
            'https://sellingpartnerapi-eu.amazon.com/reports/2021-06-30/reports' => Http::response(['reportId' => 'rep-1']),
            'https://sellingpartnerapi-eu.amazon.com/reports/2021-06-30/reports/rep-1' => Http::response([
                'processingStatus' => 'DONE',
                'reportDocumentId' => 'doc-1',
            ]),
            'https://sellingpartnerapi-eu.amazon.com/reports/2021-06-30/documents/doc-1' => Http::response([
                'url' => 'https://reports.example.com/listings.tsv',
            ]),
            'https://reports.example.com/listings.tsv' => Http::response($tsv),
            'https://sellingpartnerapi-eu.amazon.com/catalog/2022-04-01/items/B09TEST001*' => Http::response([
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
            'https://api.flipkart.net/oauth-service/oauth/token*' => Http::response([
                'access_token' => 'fk-token',
                'expires_in' => 3600,
            ]),
            'https://api.flipkart.net/sellers/v3/listings/search' => Http::response([
                'listings' => [
                    [
                        'skuId' => 'RAD-DESK-01',
                        'fsn' => 'FSNTEST001',
                        'productTitle' => 'Radiant Study Desk',
                        'description' => 'Flipkart listing',
                        'images' => [['url' => 'https://example.com/fk-desk.jpg']],
                    ],
                ],
            ]),
        ]);

        $this->actingAs($admin)
            ->post(route('admin.marketplace-sync.sync', 'amazon'))
            ->assertRedirect();

        $product = Product::query()->where('sku', 'RAD-DESK-01')->firstOrFail();
        $this->assertSame('B09TEST001', $product->amazon_asin);
        $this->assertSame('https://www.amazon.in/dp/B09TEST001', $product->amazon_url);
        $this->assertSame(['Solid pine frame'], $product->highlights);

        $this->actingAs($admin)
            ->post(route('admin.marketplace-sync.sync', 'flipkart'))
            ->assertRedirect();

        $product->refresh();
        $this->assertSame('FSNTEST001', $product->flipkart_fsn);
        $this->assertSame('https://www.flipkart.com/product/p/itme?pid=FSNTEST001', $product->flipkart_url);
        $this->assertSame('https://www.amazon.in/dp/B09TEST001', $product->amazon_url);
    }
}
