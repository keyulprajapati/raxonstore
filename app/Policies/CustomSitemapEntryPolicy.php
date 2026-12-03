<?php

declare(strict_types=1);

namespace App\Policies;

use App\Models\CustomSitemapEntry;
use App\Models\User;
use App\Policies\Concerns\ChecksAdminRole;

final class CustomSitemapEntryPolicy
{
    use ChecksAdminRole;

    public function viewAny(User $user): bool
    {
        return $this->canViewAdminResource($user);
    }

    public function create(User $user): bool
    {
        return $this->canManageAdminResource($user);
    }

    public function updateControl(User $user): bool
    {
        return $this->canManageAdminResource($user);
    }

    public function delete(User $user, CustomSitemapEntry $entry): bool
    {
        return $this->canManageAdminResource($user);
    }
}
