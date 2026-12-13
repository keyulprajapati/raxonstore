<?php

declare(strict_types=1);

namespace Tests\Feature;

use App\Enums\UserRole;
use App\Jobs\SyncMarketplaceProductsJob;
use App\Models\MarketplaceConnection;
use App\Models\MarketplaceSyncLog;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Inertia\Testing\AssertableInertia as Assert;
use RuntimeException;
use Tests\TestCase;

final class QueueMonitorTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_view_failed_jobs_pending_jobs_and_sync_diagnostics(): void
    {
        $owner = User::factory()->create(['role' => UserRole::OWNER]);

        $uuid = (string) Str::uuid();
        DB::table('failed_jobs')->insert([
            'uuid' => $uuid,
            'connection' => 'database',
            'queue' => 'default',
            'payload' => json_encode([
                'uuid' => $uuid,
                'displayName' => SyncMarketplaceProductsJob::class,
            ]),
            'exception' => "RuntimeException: Amazon SP-API returned 403 unauthorized\n#0 app/Services/AmazonSpApiService.php",
            'failed_at' => now(),
        ]);

        DB::table('jobs')->insert([
            'queue' => 'default',
            'payload' => json_encode(['displayName' => SyncMarketplaceProductsJob::class]),
            'attempts' => 0,
            'reserved_at' => null,
            'available_at' => now()->timestamp,
            'created_at' => now()->subMinutes(10)->timestamp,
        ]);

        MarketplaceSyncLog::query()->create([
            'platform' => 'AMAZON',
            'triggered_by' => 'manual',
            'status' => 'FAILED',
            'error_message' => 'Timed out waiting for Amazon listings report.',
            'started_at' => now()->subMinutes(5),
            'finished_at' => now()->subMinute(),
        ]);

        $this->actingAs($owner)
            ->get(route('admin.jobs.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Admin/QueueJobs')
                ->where('summary.pendingCount', 1)
                ->where('summary.stuckPendingCount', 1)
                ->where('summary.failedCount', 1)
                ->where('summary.failedSyncCount', 1)
                ->where('failedJobs.items.0.jobName', 'SyncMarketplaceProductsJob')
                ->where('failedJobs.items.0.hint', fn ($v) => is_string($v) && str_contains($v, '403 Denied'))
                ->where('syncIssues.items.0.hint', fn ($v) => is_string($v) && str_contains($v, 'timed out'))
            );

        // Staff cannot retry or delete failed jobs
        $staff = User::factory()->create(['role' => UserRole::STAFF]);
        $this->actingAs($staff)->get(route('admin.jobs.index'))->assertOk();
        $this->actingAs($staff)->post(route('admin.jobs.retry', $uuid))->assertForbidden();
        $this->actingAs($staff)->delete(route('admin.jobs.forget', $uuid))->assertForbidden();

        // Owner can forget failed job
        $this->actingAs($owner)->delete(route('admin.jobs.forget', $uuid))->assertRedirect();
        $this->assertDatabaseMissing('failed_jobs', ['uuid' => $uuid]);
    }

    public function test_sync_job_failed_hook_marks_running_sync_log_as_failed(): void
    {
        MarketplaceConnection::query()->create([
            'platform' => 'AMAZON',
            'enabled' => true,
            'auto_sync_frequency' => 'hourly',
            'default_import_status' => 'ACTIVE',
        ]);

        $runningLog = MarketplaceSyncLog::query()->create([
            'platform' => 'AMAZON',
            'triggered_by' => 'manual',
            'status' => 'RUNNING',
            'started_at' => now()->subMinutes(2),
        ]);

        $job = new SyncMarketplaceProductsJob('AMAZON', 'manual');
        $job->failed(new RuntimeException('Maximum execution time of 60 seconds exceeded'));

        $runningLog->refresh();
        $this->assertSame('FAILED', $runningLog->status);
        $this->assertSame('Maximum execution time of 60 seconds exceeded', $runningLog->error_message);
        $this->assertNotNull($runningLog->finished_at);
    }

    public function test_log_viewer_is_restricted_to_owner_and_admin(): void
    {
        $this->get('/admin/log-viewer')->assertRedirectContains('/admin/login');

        $staff = User::factory()->create(['role' => UserRole::STAFF]);
        $this->actingAs($staff)->get('/admin/log-viewer')->assertForbidden();

        $owner = User::factory()->create(['role' => UserRole::OWNER]);
        $this->actingAs($owner)->get('/admin/log-viewer')->assertOk();
    }
}
