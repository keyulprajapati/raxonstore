<?php

declare(strict_types=1);

namespace App\Services;

use App\Enums\ActivityAction;
use App\Enums\ActivityEntity;
use App\Models\ActivityLog;

final class ActivityService
{
    public function log(
        ?int $userId,
        ActivityAction $action,
        ActivityEntity $entity,
        string $summary,
        string $entityId = '',
    ): ActivityLog {
        return ActivityLog::create([
            'user_id' => $userId,
            'action' => $action,
            'entity' => $entity,
            'entity_id' => $entityId,
            'summary' => $summary,
            'created_at' => now(),
        ]);
    }
}
