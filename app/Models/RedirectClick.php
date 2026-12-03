<?php

declare(strict_types=1);

namespace App\Models;

use App\Enums\MarketplacePlatform;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class RedirectClick extends Model
{
    use HasFactory;

    public const UPDATED_AT = null;

    public const PLATFORMS = ['AMAZON', 'FLIPKART'];

    protected $fillable = [
        'product_id',
        'platform',
        'target_url',
        'referrer',
        'user_agent',
        'created_at',
    ];

    protected function casts(): array
    {
        return [
            'platform' => MarketplacePlatform::class,
            'created_at' => 'datetime',
        ];
    }

    public function product(): BelongsTo
    {
        return $this->belongsTo(Product::class);
    }
}
