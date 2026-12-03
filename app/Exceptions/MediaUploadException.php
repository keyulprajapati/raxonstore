<?php

declare(strict_types=1);

namespace App\Exceptions;

final class MediaUploadException extends RadiantDomainException
{
    public function __construct(string $message, int $statusCode = 422)
    {
        parent::__construct($message, $statusCode, 'file');
    }
}
