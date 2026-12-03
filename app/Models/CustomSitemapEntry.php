<?php

declare(strict_types=1);

namespace App\Models;

use App\Enums\SitemapChangeFreq;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class CustomSitemapEntry extends Model
{
    use HasFactory;

    protected $fillable = [
        'path',
        'label',
        'priority',
        'change_freq',
        'is_active',
        'last_modified',
    ];

    protected function casts(): array
    {
        return [
            'priority' => 'float',
            'change_freq' => SitemapChangeFreq::class,
            'is_active' => 'boolean',
            'last_modified' => 'datetime',
        ];
    }

    public function scopeActive(Builder $query): Builder
    {
        return $query->where('is_active', true);
    }
}
