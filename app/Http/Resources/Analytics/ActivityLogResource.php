<?php

declare(strict_types=1);

namespace App\Http\Resources\Analytics;

use App\Enums\ActivityAction;
use App\Enums\ActivityEntity;
use App\Models\ActivityLog;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin ActivityLog
 */
final class ActivityLogResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $action = $this->action instanceof ActivityAction
            ? $this->action->value
            : (string) $this->action;

        $entity = $this->entity instanceof ActivityEntity
            ? $this->entity->value
            : (string) $this->entity;

        return [
            'id' => (string) $this->id,
            'action' => $action,
            'entity' => $entity,
            'summary' => $this->summary,
            'createdAt' => $this->created_at?->toISOString() ?? '',
        ];
    }
}
