<?php

declare(strict_types=1);

namespace Tests\Feature;

use App\Enums\UserRole;
use App\Models\SiteSetting;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Carbon;
use Inertia\Testing\AssertableInertia as Assert;
use Spatie\Analytics\Facades\Analytics;
use Tests\TestCase;

final class GoogleAnalyticsTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(DatabaseSeeder::class);
    }

    public function test_admin_analytics_renders_gracefully_without_property_id(): void
    {
        config([
            'analytics.property_id' => null,
            'analytics.service_account_credentials_json' => [
                'project_id' => 'radiant-517603',
                'client_email' => 'radiant-analytics@radiant-517603.iam.gserviceaccount.com',
                'private_key' => 'test-key',
            ],
        ]);

        $admin = User::factory()->create(['role' => UserRole::ADMIN]);

        $this->actingAs($admin)
            ->get(route('admin.analytics.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Admin/Analytics')
                ->where('googleAnalytics.status', 'needs_property_id')
                ->where('googleAnalytics.hasCredentials', true)
                ->where('googleAnalytics.serviceAccountEmail', 'radiant-analytics@radiant-517603.iam.gserviceaccount.com')
            );
    }

    public function test_admin_analytics_displays_spatie_ga4_report_when_configured(): void
    {
        config([
            'analytics.property_id' => '412345678',
            'analytics.service_account_credentials_json' => [
                'type' => 'service_account',
                'project_id' => 'radiant-517603',
                'client_email' => 'radiant-analytics@radiant-517603.iam.gserviceaccount.com',
                'private_key' => 'test-key',
            ],
        ]);

        $mock = \Mockery::mock(\Spatie\Analytics\Analytics::class);
        $mock->shouldReceive('setPropertyId')->once()->with('412345678')->andReturnSelf();
        $mock->shouldReceive('fetchTotalVisitorsAndPageViews')->once()->andReturn(collect([
            ['date' => Carbon::parse('2026-12-11'), 'activeUsers' => 42, 'screenPageViews' => 115],
            ['date' => Carbon::parse('2026-12-12'), 'activeUsers' => 58, 'screenPageViews' => 140],
        ]));
        $mock->shouldReceive('fetchMostVisitedPages')->once()->andReturn(collect([
            ['pageTitle' => 'Radiant Home', 'fullPageUrl' => 'https://www.radiantstore.in/', 'screenPageViews' => 180],
        ]));
        $mock->shouldReceive('fetchTopReferrers')->once()->andReturn(collect([
            ['pageReferrer' => 'google.com', 'screenPageViews' => 95],
        ]));
        $mock->shouldReceive('fetchTopCountries')->once()->andReturn(collect([
            ['country' => 'India', 'screenPageViews' => 230],
        ]));
        $mock->shouldReceive('fetchUserTypes')->once()->andReturn(collect([
            ['newVsReturning' => 'new', 'activeUsers' => 75],
            ['newVsReturning' => 'returning', 'activeUsers' => 25],
        ]));

        Analytics::swap($mock);

        $admin = User::factory()->create(['role' => UserRole::OWNER]);

        $this->actingAs($admin)
            ->get(route('admin.analytics.index', ['days' => 14]))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Admin/Analytics')
                ->where('googleAnalytics.status', 'connected')
                ->where('googleAnalytics.summary.totalVisitors', 100)
                ->where('googleAnalytics.summary.totalPageViews', 255)
                ->has('googleAnalytics.dailySeries', 2)
                ->where('googleAnalytics.topPages.0.url', 'https://www.radiantstore.in/')
                ->where('googleAnalytics.topCountries.0.country', 'India')
            );
    }

    public function test_admin_can_save_ga4_ids_and_storefront_renders_gtag_while_staff_cannot(): void
    {
        $staff = User::factory()->create(['role' => UserRole::STAFF]);
        $this->actingAs($staff)
            ->put(route('admin.analytics.config'), [
                'ga4_property_id' => '412345678',
                'ga4_measurement_id' => 'G-ABC123DEF4',
            ])
            ->assertForbidden();

        $admin = User::factory()->create(['role' => UserRole::ADMIN]);
        $this->actingAs($admin)
            ->put(route('admin.analytics.config'), [
                'ga4_property_id' => '412345678',
                'ga4_measurement_id' => 'G-ABC123DEF4',
            ])
            ->assertRedirect();

        $settings = SiteSetting::query()->where('setting_key', 'default')->firstOrFail();
        $this->assertSame('412345678', $settings->ga4_property_id);
        $this->assertSame('G-ABC123DEF4', $settings->ga4_measurement_id);

        $this->get('/')
            ->assertOk()
            ->assertSee('googletagmanager.com/gtag/js?id=G-ABC123DEF4', false);

        $this->actingAs($admin)
            ->put(route('admin.analytics.config'), [
                'ga4_property_id' => '412345678',
                'ga4_measurement_id' => 'GTM-5ZNQPTJX',
            ])
            ->assertRedirect();

        $this->get('/')
            ->assertOk()
            ->assertSee('https://www.googletagmanager.com/gtm.js?id=', false)
            ->assertSee('GTM-5ZNQPTJX', false);

        $this->actingAs($admin)
            ->get(route('admin.dashboard'))
            ->assertOk()
            ->assertDontSee('GTM-5ZNQPTJX', false);
    }
}
