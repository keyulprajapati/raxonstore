<?php

declare(strict_types=1);

namespace App\Listeners;

use App\Events\Contracts\AuditableActivityEvent;
use App\Services\ActivityService;

final readonly class WriteActivityLogListener
{
    public function __construct(
        private ActivityService $activityService,
    ) {}

    public function handle(AuditableActivityEvent $event): void
    {
        $this->activityService->log(
            userId: $event->activityUserId(),
            action: $event->activityAction(),
            entity: $event->activityEntity(),
            summary: $event->activitySummary(),
            entityId: $event->activityEntityId(),
        );
    }
}
