<?php

declare(strict_types=1);

namespace App\Events;

use App\Enums\ActivityAction;
use App\Enums\ActivityEntity;
use App\Events\Contracts\AuditableActivityEvent;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

final class CatalogEntityMutated implements AuditableActivityEvent
{
    use Dispatchable, SerializesModels;

    public function __construct(
        public readonly ?int $userId,
        public readonly ActivityAction $action,
        public readonly ActivityEntity $entity,
        public readonly string $summary,
        public readonly string $entityId = '',
    ) {}

    public function activityUserId(): ?int
    {
        return $this->userId;
    }

    public function activityAction(): ActivityAction
    {
        return $this->action;
    }

    public function activityEntity(): ActivityEntity
    {
        return $this->entity;
    }

    public function activitySummary(): string
    {
        return $this->summary;
    }

    public function activityEntityId(): string
    {
        return $this->entityId;
    }
}
