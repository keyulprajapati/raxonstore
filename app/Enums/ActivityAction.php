<?php

declare(strict_types=1);

namespace App\Enums;

enum ActivityAction: string
{
    case CREATE = 'CREATE';
    case UPDATE = 'UPDATE';
    case DELETE = 'DELETE';
    case UPLOAD = 'UPLOAD';
    case LOGIN = 'LOGIN';

    /**
     * @return list<string>
     */
    public static function values(): array
    {
        return array_column(self::cases(), 'value');
    }
}
