<?php

declare(strict_types=1);

namespace Tests\Feature;

use App\Enums\UserRole;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

final class AdminGuideTest extends TestCase
{
    use RefreshDatabase;

    public function test_guest_is_redirected_to_login_for_guide_and_pdf(): void
    {
        $this->get(route('admin.guides.amazon-sync'))->assertRedirect();
        $this->get(route('admin.guides.amazon-sync.pdf'))->assertRedirect();

        $this->get(route('admin.guides.amazon-sync'))
            ->assertRedirectContains('/admin/login');
    }

    public function test_staff_cannot_open_guide_or_pdf(): void
    {
        $staff = User::factory()->create(['role' => UserRole::STAFF]);

        $this->actingAs($staff)->get(route('admin.guides.amazon-sync'))->assertForbidden();
        $this->actingAs($staff)->get(route('admin.guides.amazon-sync.pdf'))->assertForbidden();
    }

    public function test_owner_and_admin_can_open_guide_as_uncached_html(): void
    {
        foreach ([UserRole::OWNER, UserRole::ADMIN] as $role) {
            $user = User::factory()->create(['role' => $role]);

            $response = $this->actingAs($user)->get(route('admin.guides.amazon-sync'));

            $response->assertOk();
            $this->assertStringStartsWith('text/html', (string) $response->headers->get('Content-Type'));
            $this->assertStringContainsString('no-store', (string) $response->headers->get('Cache-Control'));
            $this->assertStringContainsString('Connect your Amazon store', $response->streamedContent());
        }
    }

    public function test_admin_can_download_guide_pdf(): void
    {
        $admin = User::factory()->create(['role' => UserRole::ADMIN]);

        $response = $this->actingAs($admin)->get(route('admin.guides.amazon-sync.pdf'));

        $response->assertOk();
        $this->assertSame('application/pdf', $response->headers->get('Content-Type'));
        $this->assertStringContainsString('Amazon-Sync-Setup-Guide.pdf', (string) $response->headers->get('Content-Disposition'));
        $this->assertStringContainsString('no-store', (string) $response->headers->get('Cache-Control'));
    }

    public function test_keys_checklist_is_owner_and_admin_only(): void
    {
        $this->get(route('admin.guides.amazon-keys'))->assertRedirectContains('/admin/login');
        $this->get(route('admin.guides.amazon-keys.pdf'))->assertRedirectContains('/admin/login');

        $staff = User::factory()->create(['role' => UserRole::STAFF]);
        $this->actingAs($staff)->get(route('admin.guides.amazon-keys'))->assertForbidden();
        $this->actingAs($staff)->get(route('admin.guides.amazon-keys.pdf'))->assertForbidden();

        $owner = User::factory()->create(['role' => UserRole::OWNER]);
        $html = $this->actingAs($owner)->get(route('admin.guides.amazon-keys'));
        $html->assertOk();
        $this->assertStringContainsString('no-store', (string) $html->headers->get('Cache-Control'));
        $this->assertStringContainsString('Check your Amazon app', $html->streamedContent());

        $pdf = $this->actingAs($owner)->get(route('admin.guides.amazon-keys.pdf'));
        $pdf->assertOk();
        $this->assertSame('application/pdf', $pdf->headers->get('Content-Type'));
        $this->assertStringContainsString('Amazon-Keys-Checklist.pdf', (string) $pdf->headers->get('Content-Disposition'));
    }

    public function test_guide_files_are_not_publicly_served(): void
    {
        $this->assertFileDoesNotExist(public_path('Amazon-Sync-Setup-Guide.html'));
        $this->assertFileDoesNotExist(public_path('docs/Amazon-Sync-Setup-Guide.pdf'));
        $this->assertFileDoesNotExist(public_path('Radiant-Admin-User-Manual.pdf'));
        $this->assertFileExists(resource_path('docs/Amazon-Sync-Setup-Guide.html'));
        $this->assertFileExists(resource_path('docs/Amazon-Sync-Setup-Guide.pdf'));
        $this->assertFileExists(resource_path('docs/Radiant-Admin-User-Manual.html'));
        $this->assertFileExists(resource_path('docs/Radiant-Admin-User-Manual.pdf'));
    }

    public function test_authenticated_admin_users_can_view_and_download_user_manuals(): void
    {
        $this->get(route('admin.manuals.index'))->assertRedirectContains('/admin/login');
        $this->get(route('admin.guides.user-manual.pdf'))->assertRedirectContains('/admin/login');

        $staff = User::factory()->create(['role' => UserRole::STAFF]);

        $this->actingAs($staff)->get(route('admin.manuals.index'))->assertOk();
        $this->actingAs($staff)
            ->get(route('admin.guides.user-manual'))
            ->assertOk();

        $masterPdf = $this->actingAs($staff)->get(route('admin.guides.user-manual.pdf'));
        $masterPdf->assertOk();
        $this->assertSame('application/pdf', $masterPdf->headers->get('Content-Type'));
        $this->assertStringContainsString('Radiant-Admin-User-Manual.pdf', (string) $masterPdf->headers->get('Content-Disposition'));

        $this->actingAs($staff)->get(route('admin.guides.product-sync-logic'))->assertOk();
        $logicPdf = $this->actingAs($staff)->get(route('admin.guides.product-sync-logic.pdf'));
        $logicPdf->assertOk();
        $this->assertSame('application/pdf', $logicPdf->headers->get('Content-Type'));
        $this->assertStringContainsString('Product-Sync-Logic-Guide.pdf', (string) $logicPdf->headers->get('Content-Disposition'));

        foreach (['dashboard', 'products', 'categories', 'seo-manager', 'sitemaps', 'analytics', 'marketplace-sync', 'media-storage', 'settings'] as $module) {
            $this->actingAs($staff)->get(route('admin.guides.module', $module))->assertOk();
            $modPdf = $this->actingAs($staff)->get(route('admin.guides.module.pdf', $module));
            $modPdf->assertOk();
            $this->assertSame('application/pdf', $modPdf->headers->get('Content-Type'));
        }

        $this->actingAs($staff)->get(route('admin.guides.module.pdf', 'unknown-module'))->assertNotFound();
    }
}
