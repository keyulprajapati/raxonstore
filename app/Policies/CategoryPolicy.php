<?php

declare(strict_types=1);

namespace App\Policies;

use App\Models\Category;
use App\Models\User;
use App\Policies\Concerns\ChecksAdminRole;

final class CategoryPolicy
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

    public function update(User $user, Category $category): bool
    {
        return $this->canManageAdminResource($user);
    }

    public function delete(User $user, Category $category): bool
    {
        return $this->canManageAdminResource($user);
    }
}
