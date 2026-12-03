<?php

declare(strict_types=1);

namespace App\Exceptions;

final class InvalidMarketplaceUrlException extends RadiantDomainException
{
    public function __construct(string $message = 'Target marketplace link is unavailable or invalid.')
    {
        parent::__construct($message, 404, 'platform');
    }
}
