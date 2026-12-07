<?php

declare(strict_types=1);

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class MarketplaceConnection extends Model
{
    public const FREQUENCIES = ['manual', 'hourly', 'daily'];

    public const IMPORT_STATUSES = ['DRAFT', 'ACTIVE'];

    protected $fillable = [
        'platform',
        'enabled',
        'credentials',
        'auto_sync_frequency',
        'default_import_status',
        'last_synced_at',
        'last_status',
        'last_summary',
    ];

    protected function casts(): array
    {
        return [
            'enabled' => 'boolean',
            'credentials' => 'encrypted:array',
            'last_synced_at' => 'datetime',
            'last_summary' => 'array',
        ];
    }

    /**
     * Resolve effective credentials strictly from database-stored settings.
     *
     * @return array<string, string>
     */
    public function resolvedCredentials(): array
    {
        $stored = is_array($this->credentials) ? $this->credentials : [];

        $amazonEnv = strtolower((string) config('services.amazon_sp.env', 'production'));
        $defaultAmazonEndpoint = $amazonEnv === 'sandbox'
            ? (string) config('services.amazon_sp.sandbox_endpoint', 'https://sandbox.sellingpartnerapi-eu.amazon.com')
            : (string) config('services.amazon_sp.production_endpoint', 'https://sellingpartnerapi-eu.amazon.com');

        $defaults = match ($this->platform) {
            'AMAZON' => [
                'client_id' => '',
                'client_secret' => '',
                'refresh_token' => '',
                'seller_id' => '',
                'marketplace_id' => 'A21TJRUUN4KGV',
                'endpoint' => $defaultAmazonEndpoint,
            ],
            'FLIPKART' => [
                'app_id' => '',
                'app_secret' => '',
                'base_url' => 'https://api.flipkart.net/sellers',
                'oauth_url' => 'https://api.flipkart.net/oauth-service/oauth/token',
            ],
            default => [],
        };

        $resolved = $defaults;
        foreach ($stored as $key => $value) {
            if (is_string($value) && trim($value) !== '') {
                $resolved[$key] = trim($value);
            }
        }

        return $resolved;
    }

    public function hasRequiredCredentials(): bool
    {
        $creds = $this->resolvedCredentials();

        return match ($this->platform) {
            'AMAZON' => $creds['client_id'] !== ''
                && $creds['client_secret'] !== ''
                && $creds['refresh_token'] !== '',
            'FLIPKART' => $creds['app_id'] !== ''
                && $creds['app_secret'] !== '',
            default => false,
        };
    }
}
