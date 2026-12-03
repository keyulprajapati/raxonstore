<?php

declare(strict_types=1);

namespace App\Policies\Concerns;

use App\Enums\UserRole;
use App\Models\User;

trait ChecksAdminRole
{
    protected function canViewAdminResource(User $user): bool
    {
        return $user->hasAnyRole([UserRole::OWNER, UserRole::ADMIN, UserRole::STAFF]);
    }

    protected function canManageAdminResource(User $user): bool
    {
        return $user->hasAnyRole([UserRole::OWNER, UserRole::ADMIN]);
    }
}
