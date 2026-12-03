<?php

declare(strict_types=1);

namespace App\Events;

use App\Models\RedirectClick;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

final class RedirectClickRecorded
{
    use Dispatchable, SerializesModels;

    public function __construct(
        public readonly RedirectClick $click,
    ) {}
}
