<?php

declare(strict_types=1);

namespace App\Http\Resources;

use App\Enums\UserRole;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin User
 */
final class AdminUserResource extends JsonResource
{
    /**
     * @return array{id: string, name: string|null, email: string, role: string}
     */
    public function toArray(Request $request): array
    {
        $role = $this->role instanceof UserRole ? $this->role->value : (string) $this->role;

        return [
            'id' => (string) $this->id,
            'name' => $this->name,
            'email' => $this->email,
            'role' => $role,
        ];
    }
}
