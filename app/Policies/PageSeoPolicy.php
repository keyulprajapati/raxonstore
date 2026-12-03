<?php

declare(strict_types=1);

namespace App\Policies;

use App\Models\PageSeo;
use App\Models\User;
use App\Policies\Concerns\ChecksAdminRole;

final class PageSeoPolicy
{
    use ChecksAdminRole;

    public function viewAny(User $user): bool
    {
        return $this->canViewAdminResource($user);
    }

    public function upsert(User $user): bool
    {
        return $this->canManageAdminResource($user);
    }

    public function delete(User $user, PageSeo $pageSeo): bool
    {
        return $this->canManageAdminResource($user);
    }
}
