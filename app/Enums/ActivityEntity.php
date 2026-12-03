<?php

declare(strict_types=1);

namespace App\Enums;

enum ActivityEntity: string
{
    case PRODUCT = 'PRODUCT';
    case CATEGORY = 'CATEGORY';
    case PAGE_SEO = 'PAGE_SEO';
    case SITEMAP = 'SITEMAP';
    case SETTING = 'SETTING';
    case MEDIA = 'MEDIA';

    /**
     * @return list<string>
     */
    public static function values(): array
    {
        return array_column(self::cases(), 'value');
    }
}
