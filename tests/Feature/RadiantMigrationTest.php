<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Product;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class RadiantMigrationTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(DatabaseSeeder::class);
    }

    public function test_storefront_pages_render_with_seeded_data(): void
    {
        $category = Category::factory()->create();
        $draftOnlyCategory = Category::factory()->create();

        $product = Product::factory()->create([
            'category_id' => $category->id,
            'status' => 'ACTIVE',
            'is_featured' => true,
        ]);

        Product::factory()->create([
            'category_id' => $category->id,
            'status' => 'DRAFT',
        ]);

        Product::factory()->create([
            'category_id' => $draftOnlyCategory->id,
            'status' => 'DRAFT',
        ]);

        $this->get('/')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Storefront/Home')
                ->has('categories', 1)
                ->where('categories.0.count', 1)
                ->has('products', 1)
            );

        $this->get('/products')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Storefront/Products')
                ->has('products', 1)
            );

        $this->get('/about')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Storefront/About')
            );

        $this->get("/products/{$product->slug}")
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Storefront/ProductShow')
                ->where('product.slug', $product->slug)
            );
    }

    public function test_redirect_click_tracking_increments_counter_and_redirects(): void
    {
        $category = Category::factory()->create();
        $product = Product::factory()->create([
            'category_id' => $category->id,
            'status' => 'ACTIVE',
            'amazon_url' => 'https://www.amazon.in/dp/B0TESTREDIRECT',
        ]);
        $initialCount = $product->click_count;

        $response = $this->get("/go/{$product->slug}?platform=amazon");
        $response->assertRedirect($product->amazon_url);

        $product->refresh();
        $this->assertSame($initialCount + 1, $product->click_count);
        $this->assertDatabaseHas('redirect_clicks', [
            'product_id' => $product->id,
            'platform' => 'AMAZON',
        ]);
    }

    public function test_dynamic_sitemap_and_robots_render(): void
    {
        $category = Category::factory()->create();
        $product = Product::factory()->create([
            'category_id' => $category->id,
            'slug' => 'study-table-green',
            'status' => 'ACTIVE',
            'include_in_sitemap' => true,
            'no_index' => false,
        ]);

        $this->get('/robots.txt')
            ->assertOk()
            ->assertHeader('Content-Type', 'text/plain; charset=UTF-8')
            ->assertSee('Disallow: /admin')
            ->assertSee('Sitemap:');

        $this->get('/sitemap.xml')
            ->assertOk()
            ->assertHeader('Content-Type', 'application/xml; charset=UTF-8')
            ->assertSee('<urlset', false)
            ->assertSee("/products/{$product->slug}");
    }

    public function test_admin_routes_require_auth_and_role_permissions(): void
    {
        $this->get('/admin/dashboard')->assertRedirect('/admin/login?next=%2Fadmin%2Fdashboard');

        $staff = User::factory()->staff()->create();
        $this->actingAs($staff)
            ->get('/admin/dashboard')
            ->assertOk();

        // STAFF cannot mutate products or open create/edit category pages (OWNER/ADMIN only)
        $this->actingAs($staff)
            ->get('/admin/categories/new')
            ->assertForbidden();

        $this->actingAs($staff)
            ->post('/admin/categories', [
                'name' => 'Test Cat',
                'slug' => 'test-cat',
                'sitemap_change_freq' => 'weekly',
            ])
            ->assertForbidden();

        $owner = User::where('role', 'OWNER')->firstOrFail();
        $this->actingAs($owner)
            ->get('/admin/dashboard')
            ->assertOk()
            ->assertHeader('X-Robots-Tag', 'noindex, nofollow');
    }

    public function test_admin_can_create_category_product_and_upload_media(): void
    {
        $owner = User::where('role', 'OWNER')->firstOrFail();

        $this->actingAs($owner)
            ->get('/admin/categories/new')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Admin/Categories/Form')
                ->where('mode', 'create')
            );

        $createRes = $this->actingAs($owner)->post('/admin/categories', [
            'name' => 'Monitor Risers',
            'slug' => 'monitor-risers',
            'description' => 'Ergonomic risers',
            'sitemap_priority' => 0.7,
            'sitemap_change_freq' => 'weekly',
            'sort_order' => 4,
            'is_active' => true,
            'include_in_sitemap' => true,
        ]);

        $category = Category::where('slug', 'monitor-risers')->firstOrFail();
        $createRes->assertRedirect("/admin/categories/{$category->id}");

        $this->actingAs($owner)
            ->get("/admin/categories/{$category->id}")
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Admin/Categories/Form')
                ->where('mode', 'edit')
                ->where('categoryId', (string) $category->id)
                ->where('initialValues.name', 'Monitor Risers')
            );

        $this->actingAs($owner)->post('/admin/products', [
            'name' => 'Radiant Ergonomic Monitor Stand',
            'slug' => 'radiant-ergonomic-monitor-stand',
            'sku' => 'RAD-MON-004',
            'short_description' => 'Solid wood desk riser',
            'description' => 'Full description',
            'highlights' => ['Solid engineered wood'],
            'specifications' => [['label' => 'Brand', 'value' => 'Radiant']],
            'amazon_url' => 'https://www.amazon.in/dp/B0TEST999',
            'thumbnail_url' => '/images/raxon/school-stationery/adjustable-study-table-green.png',
            'images' => [['url' => '/images/raxon/school-stationery/adjustable-study-table-green.png', 'alt' => 'Monitor Stand']],
            'status' => 'ACTIVE',
            'is_featured' => true,
            'sort_order' => 4,
            'category_id' => $category->id,
            'seo_title' => '',
            'seo_description' => '',
            'seo_keywords' => '',
            'og_image' => '',
            'canonical_url' => '',
            'no_index' => false,
            'include_in_sitemap' => true,
            'sitemap_priority' => 0.9,
            'sitemap_change_freq' => 'weekly',
        ])->assertRedirect();

        $this->assertDatabaseHas('products', [
            'slug' => 'radiant-ergonomic-monitor-stand',
            'category_id' => $category->id,
        ]);

        // Upload & serve test
        $file = UploadedFile::fake()->image('stand.png', 200, 200);
        $uploadRes = $this->actingAs($owner)->post('/api/upload', [
            'file' => $file,
            'folder' => 'products',
        ]);
        $uploadRes->assertCreated()->assertJson(['ok' => true]);

        $url = $uploadRes->json('data.url');
        $this->get($url)->assertOk();

        // Clean up uploaded file
        $assetId = $uploadRes->json('data.id');
        $this->actingAs($owner)->delete("/admin/media/{$assetId}")->assertRedirect();
    }
}
