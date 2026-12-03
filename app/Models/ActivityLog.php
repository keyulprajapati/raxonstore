<?php

declare(strict_types=1);

namespace App\Models;

use App\Enums\ActivityAction;
use App\Enums\ActivityEntity;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ActivityLog extends Model
{
    use HasFactory;

    public const UPDATED_AT = null;

    public const ACTIONS = ['CREATE', 'UPDATE', 'DELETE', 'UPLOAD', 'LOGIN'];

    public const ENTITIES = ['PRODUCT', 'CATEGORY', 'PAGE_SEO', 'SITEMAP', 'SETTING', 'MEDIA'];

    protected $fillable = [
        'user_id',
        'action',
        'entity',
        'entity_id',
        'summary',
        'created_at',
    ];

    protected function casts(): array
    {
        return [
            'action' => ActivityAction::class,
            'entity' => ActivityEntity::class,
            'created_at' => 'datetime',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
