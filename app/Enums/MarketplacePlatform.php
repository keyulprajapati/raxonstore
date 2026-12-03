<?php

declare(strict_types=1);

namespace App\Enums;

enum MarketplacePlatform: string
{
    case AMAZON = 'AMAZON';
    case FLIPKART = 'FLIPKART';

    /**
     * @return list<string>
     */
    public static function values(): array
    {
        return array_column(self::cases(), 'value');
    }

    public function queryKey(): string
    {
        return strtolower($this->value);
    }

    public function label(): string
    {
        return match ($this) {
            self::AMAZON => 'Amazon',
            self::FLIPKART => 'Flipkart',
        };
    }
}
