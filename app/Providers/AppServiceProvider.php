<?php

declare(strict_types=1);

namespace App\Providers;

use App\Enums\UserRole;
use App\Events\AdminSignedIn;
use App\Events\CatalogEntityMutated;
use App\Events\MediaAssetMutated;
use App\Events\SeoEntityMutated;
use App\Listeners\WriteActivityLogListener;
use App\Models\User;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Support\Facades\Event;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\ServiceProvider;
use Opcodes\LogViewer\Facades\LogViewer;

final class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        //
    }

    public function boot(): void
    {
        Model::shouldBeStrict(! $this->app->isProduction());
        JsonResource::withoutWrapping();

        Gate::define('admin-panel', static function (User $user): bool {
            return $user->hasAnyRole([UserRole::OWNER, UserRole::ADMIN, UserRole::STAFF]);
        });

        Gate::define('admin-manage', static function (User $user): bool {
            return $user->hasAnyRole([UserRole::OWNER, UserRole::ADMIN]);
        });

        LogViewer::auth(static function (Request $request): bool {
            return $request->user()?->hasAnyRole([UserRole::OWNER, UserRole::ADMIN]) ?? false;
        });

        Event::listen([
            AdminSignedIn::class,
            CatalogEntityMutated::class,
            MediaAssetMutated::class,
            SeoEntityMutated::class,
        ], WriteActivityLogListener::class);
    }
}
