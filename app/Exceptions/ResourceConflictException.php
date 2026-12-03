<?php

declare(strict_types=1);

namespace App\Exceptions;

final class ResourceConflictException extends RadiantDomainException
{
    public function __construct(string $message, ?string $errorKey = null)
    {
        parent::__construct($message, 422, $errorKey);
    }
}
