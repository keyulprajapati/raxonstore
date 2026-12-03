<?php

declare(strict_types=1);

namespace App\DTOs\Analytics;

use Illuminate\Http\Request;

final readonly class PaginationQueryData
{
    public function __construct(
        public int $page,
        public int $pageSize,
    ) {}

    public static function fromRequest(Request $request, int $defaultPageSize = 20): self
    {
        return new self(
            page: max(1, (int) $request->query('page', 1)),
            pageSize: min(100, max(1, (int) $request->query('pageSize', $defaultPageSize))),
        );
    }
}
