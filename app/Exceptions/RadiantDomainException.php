<?php

declare(strict_types=1);

namespace App\Exceptions;

use RuntimeException;

abstract class RadiantDomainException extends RuntimeException
{
    public function __construct(
        string $message,
        protected readonly int $statusCode = 422,
        protected readonly ?string $errorKey = null,
    ) {
        parent::__construct($message);
    }

    public function statusCode(): int
    {
        return $this->statusCode;
    }

    public function errorKey(): ?string
    {
        return $this->errorKey;
    }
}
