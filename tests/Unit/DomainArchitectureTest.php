<?php

declare(strict_types=1);

namespace Tests\Unit;

use App\Actions\Analytics\RecordRedirectClickAction;
use App\Actions\Catalog\CreateProductAction;
use App\Actions\Seo\UpdateSitemapControlAction;
use App\DTOs\Analytics\RedirectRequestData;
use App\DTOs\Catalog\ProductData;
use App\DTOs\Catalog\ProductImageData;
use App\DTOs\Catalog\ProductSpecData;
use App\DTOs\Seo\SitemapControlData;
use App\Enums\ActivityAction;
use App\Enums\ActivityEntity;
use App\Enums\MarketplacePlatform;
use App\Enums\ProductStatus;
use App\Enums\SitemapChangeFreq;
use App\Enums\UserRole;
use App\Exceptions\MediaUploadException;
use App\Models\ActivityLog;
use App\Models\Category;
use App\Models\Product;
use App\Models\User;
use App\Services\Media\MediaStorageService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Tests\TestCase;

final class DomainArchitectureTest extends TestCase
{
    use RefreshDatabase;

    public function test_user_has_any_role_accepts_enums_and_strings(): void
    {
        $staff = User::factory()->create(['role' => UserRole::STAFF]);

        $this->assertTrue($staff->hasAnyRole([UserRole::STAFF]));
        $this->assertTrue($staff->hasAnyRole(['OWNER', 'STAFF']));
        $this->assertFalse($staff->hasAnyRole([UserRole::OWNER, UserRole::ADMIN]));
        $this->assertSame(UserRole::STAFF, $staff->role);
    }

    public function test_create_product_action_persists_relations_and_writes_activity_via_listener(): void
    {
        $owner = User::factory()->create(['role' => UserRole::OWNER]);
        $category = Category::create([
            'name' => 'Desks',
            'slug' => 'desks',
            'sitemap_change_freq' => SitemapChangeFreq::WEEKLY,
        ]);

        $dto = new ProductData(
            name: 'Foldable Desk Pro',
            slug: 'foldable-desk-pro',
            sku: 'RAD-101',
            shortDescription: 'Compact desk',
            description: 'Full description',
            highlights: ['Compact', 'Sturdy'],
            specifications: [new ProductSpecData('Brand', 'Radiant')],
            amazonUrl: 'https://www.amazon.in/dp/B0000001',
            flipkartUrl: null,
            thumbnailUrl: '/images/raxon/school-stationery/adjustable-study-table-green.png',
            images: [new ProductImageData('/images/raxon/school-stationery/adjustable-study-table-green.png', '')],
            status: ProductStatus::ACTIVE,
            isFeatured: true,
            sortOrder: 1,
            categoryId: $category->id,
            seoTitle: '',
            seoDescription: '',
            seoKeywords: 'desk',
            ogImage: '',
            canonicalUrl: '',
            noIndex: false,
            includeInSitemap: true,
            sitemapPriority: 0.9,
            sitemapChangeFreq: SitemapChangeFreq::WEEKLY,
        );

        $product = app(CreateProductAction::class)->execute($dto, $owner->id);

        $this->assertSame(ProductStatus::ACTIVE, $product->status);
        $this->assertCount(1, $product->images);
        $this->assertSame('Foldable Desk Pro', $product->images->first()?->alt);

        $log = ActivityLog::query()->latest('id')->first();
        $this->assertNotNull($log);
        $this->assertSame(ActivityAction::CREATE, $log->action);
        $this->assertSame(ActivityEntity::PRODUCT, $log->entity);
    }

    public function test_record_redirect_click_action_handles_missing_and_valid_targets(): void
    {
        $action = app(RecordRedirectClickAction::class);

        $missing = $action->execute(new RedirectRequestData(
            slug: 'does-not-exist',
            platform: MarketplacePlatform::AMAZON,
            referrer: '',
            userAgent: 'PHPUnit',
        ));
        $this->assertFalse($missing->external);
        $this->assertSame('/products', $missing->url);

        $product = Product::create([
            'name' => 'Laptop Table',
            'slug' => 'laptop-table-unit',
            'thumbnail_url' => '/images/raxon/school-stationery/adjustable-study-table-green.png',
            'flipkart_url' => 'https://www.flipkart.com/p/test',
            'status' => ProductStatus::ACTIVE,
            'sitemap_change_freq' => SitemapChangeFreq::WEEKLY,
        ]);

        $resolved = $action->execute(new RedirectRequestData(
            slug: 'laptop-table-unit',
            platform: MarketplacePlatform::FLIPKART,
            referrer: 'https://radiant.test',
            userAgent: 'PHPUnit',
        ));

        $this->assertTrue($resolved->external);
        $this->assertSame('https://www.flipkart.com/p/test', $resolved->url);
        $this->assertSame(1, $product->fresh()->click_count);
    }

    public function test_update_sitemap_control_action_updates_target_entity(): void
    {
        $owner = User::factory()->create(['role' => UserRole::OWNER]);
        $product = Product::create([
            'name' => 'Wall Shelf',
            'slug' => 'wall-shelf-unit',
            'thumbnail_url' => '/images/raxon/school-stationery/adjustable-study-table-green.png',
            'status' => ProductStatus::ACTIVE,
            'include_in_sitemap' => true,
            'sitemap_priority' => 0.8,
            'sitemap_change_freq' => SitemapChangeFreq::WEEKLY,
        ]);

        app(UpdateSitemapControlAction::class)->execute(
            new SitemapControlData(
                type: 'product',
                id: $product->id,
                includeInSitemap: false,
                priority: 0.4,
                changeFreq: SitemapChangeFreq::MONTHLY,
            ),
            $owner->id,
        );

        $fresh = $product->fresh();
        $this->assertFalse($fresh->include_in_sitemap);
        $this->assertSame(0.4, $fresh->sitemap_priority);
        $this->assertSame(SitemapChangeFreq::MONTHLY, $fresh->sitemap_change_freq);
    }

    public function test_media_storage_rejects_unsupported_mime_types(): void
    {
        $service = app(MediaStorageService::class);
        $invalidFile = UploadedFile::fake()->create('document.pdf', 120, 'application/pdf');

        $this->expectException(MediaUploadException::class);
        $service->saveUpload($invalidFile, 'products');
    }
}
