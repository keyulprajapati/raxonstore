<?php

declare(strict_types=1);

namespace App\Policies;

use App\Models\SiteSetting;
use App\Models\User;
use App\Policies\Concerns\ChecksAdminRole;

final class SiteSettingPolicy
{
    use ChecksAdminRole;

    public function viewAny(User $user): bool
    {
        return $this->canViewAdminResource($user);
    }

    public function update(User $user, SiteSetting $setting): bool
    {
        return $this->canManageAdminResource($user);
    }
}
