<?php

declare(strict_types=1);

namespace App\Policies;

use App\Models\Product;
use App\Models\User;
use App\Policies\Concerns\ChecksAdminRole;

final class ProductPolicy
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

    public function update(User $user, Product $product): bool
    {
        return $this->canManageAdminResource($user);
    }

    public function bulkUpdate(User $user): bool
    {
        return $this->canManageAdminResource($user);
    }

    public function delete(User $user, Product $product): bool
    {
        return $this->canManageAdminResource($user);
    }
}
