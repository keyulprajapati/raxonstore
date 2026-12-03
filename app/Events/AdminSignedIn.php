<?php

declare(strict_types=1);

namespace App\Events;

use App\Enums\ActivityAction;
use App\Enums\ActivityEntity;
use App\Events\Contracts\AuditableActivityEvent;
use App\Models\User;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

final class AdminSignedIn implements AuditableActivityEvent
{
    use Dispatchable, SerializesModels;

    public function __construct(
        public readonly User $user,
    ) {}

    public function activityUserId(): ?int
    {
        return $this->user->id;
    }

    public function activityAction(): ActivityAction
    {
        return ActivityAction::LOGIN;
    }

    public function activityEntity(): ActivityEntity
    {
        return ActivityEntity::SETTING;
    }

    public function activitySummary(): string
    {
        return "Admin sign-in: {$this->user->email}";
    }

    public function activityEntityId(): string
    {
        return (string) $this->user->id;
    }
}
