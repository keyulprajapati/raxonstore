<?php

declare(strict_types=1);

namespace App\Events\Contracts;

use App\Enums\ActivityAction;
use App\Enums\ActivityEntity;

interface AuditableActivityEvent
{
    public function activityUserId(): ?int;

    public function activityAction(): ActivityAction;

    public function activityEntity(): ActivityEntity;

    public function activitySummary(): string;

    public function activityEntityId(): string;
}
