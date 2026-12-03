<?php

declare(strict_types=1);

namespace App\Enums;

enum UserRole: string
{
    case OWNER = 'OWNER';
    case ADMIN = 'ADMIN';
    case STAFF = 'STAFF';

    /**
     * @return list<string>
     */
    public static function values(): array
    {
        return array_column(self::cases(), 'value');
    }

    public function canManageContent(): bool
    {
        return match ($this) {
            self::OWNER, self::ADMIN => true,
            self::STAFF => false,
        };
    }

    public function label(): string
    {
        return match ($this) {
            self::OWNER => 'Owner',
            self::ADMIN => 'Administrator',
            self::STAFF => 'Staff',
        };
    }
}
